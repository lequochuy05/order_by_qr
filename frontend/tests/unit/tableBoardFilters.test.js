import assert from 'node:assert/strict';
import test from 'node:test';

import {
  AREA_FILTERS,
  buildAreaTabs,
  DETAIL_PAGE_SIZE,
  extractTableAreas,
  filterAndSortTables,
  paginateTables,
} from '../../src/features/table-management/lib/tableBoardFilters.js';

const sampleTables = [
  { id: 1, tableNumber: '01', status: 'AVAILABLE', area: 'Tầng 1', capacity: 4 },
  { id: 2, tableNumber: '02', status: 'OCCUPIED', area: 'Tầng 1', capacity: 4 },
  {
    id: 3,
    tableNumber: '10',
    status: 'WAITING_FOR_PAYMENT',
    area: 'Tầng 2',
    capacity: 6,
  },
  {
    id: 4,
    tableNumber: '05',
    status: 'OCCUPIED',
    area: 'Sân vườn',
    capacity: 4,
    merged: true,
    memberTableIds: [4, 6],
    memberTableNumbers: ['05', '06'],
    displayName: 'Bàn 05 + 06',
  },
  { id: 5, tableNumber: '78', status: 'AVAILABLE', area: null, capacity: 2 },
];

test('extractTableAreas and buildAreaTabs return sorted unique zones plus unassigned tab', () => {
  assert.deepEqual(extractTableAreas(sampleTables), ['Sân vườn', 'Tầng 1', 'Tầng 2']);

  const tabs = buildAreaTabs(sampleTables, {
    allLabel: 'Tất cả khu vực',
    unassignedLabel: 'Chưa phân khu',
  });
  assert.deepEqual(
    tabs.map((t) => [t.id, t.count]),
    [
      [AREA_FILTERS.ALL, 5],
      ['Sân vườn', 1],
      ['Tầng 1', 2],
      ['Tầng 2', 1],
      [AREA_FILTERS.UNASSIGNED, 1],
    ],
  );

  // When no table defines an area, buildAreaTabs hides the zone bar
  assert.deepEqual(
    buildAreaTabs([{ id: 1, tableNumber: '01', area: '  ' }]),
    [],
  );
});

test('filterAndSortTables filters by zone, status, accent-insensitive search, and prioritizes attention', () => {
  // Search accent-insensitively by zone name
  const gardenOnly = filterAndSortTables(sampleTables, { searchQuery: 'san vuon' });
  assert.deepEqual(
    gardenOnly.map((t) => t.id),
    [4],
  );

  // Search matches table number
  const table78 = filterAndSortTables(sampleTables, { searchQuery: '78' });
  assert.deepEqual(
    table78.map((t) => t.id),
    [5],
  );

  // Filter unassigned zone
  const unassigned = filterAndSortTables(sampleTables, {
    areaFilter: AREA_FILTERS.UNASSIGNED,
  });
  assert.deepEqual(
    unassigned.map((t) => t.id),
    [5],
  );

  // Prioritize overdue service request -> waiting for payment -> open service request -> occupied -> available
  const prioritized = filterAndSortTables(sampleTables, {
    prioritizeAttention: true,
    orders: {
      2: { id: 20, status: 'SERVING' },
      3: { id: 30, status: 'AWAITING_PAYMENT' },
    },
    serviceRequestsByTable: {
      6: { openCount: 1, pendingCount: 1, hasOverdue: true }, // merged member of table 4
    },
  });
  assert.deepEqual(
    prioritized.map((t) => t.id),
    [4, 3, 2, 1, 5],
  );
});

test('paginateTables slices 100 tables cleanly and clamps out-of-range page numbers', () => {
  const hundredTables = Array.from({ length: 100 }, (_, i) => ({
    id: i + 1,
    tableNumber: String(i + 1),
  }));

  const page0 = paginateTables(hundredTables, 0, DETAIL_PAGE_SIZE);
  assert.equal(page0.items.length, 24);
  assert.equal(page0.totalPages, 5);
  assert.equal(page0.startItem, 1);
  assert.equal(page0.endItem, 24);

  const lastPage = paginateTables(hundredTables, 4, DETAIL_PAGE_SIZE);
  assert.equal(lastPage.items.length, 4);
  assert.equal(lastPage.startItem, 97);
  assert.equal(lastPage.endItem, 100);

  // Clamps requested page 99 down to last page index 4
  const clamped = paginateTables(hundredTables, 99, DETAIL_PAGE_SIZE);
  assert.equal(clamped.currentPage, 4);
});
