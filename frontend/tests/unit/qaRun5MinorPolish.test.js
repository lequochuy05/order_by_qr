import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  extractTableNumberLabel,
  getTableLabelSizeClass,
} from '../../src/features/service-requests/lib/tableLabel.js';
import { isTableSessionIdMismatch } from '../../src/entities/table/lib/sessionErrors.js';
import { getSessionIdStorageKey } from '../../src/features/customer-menu/lib/restaurantSettings.js';

const testDir = dirname(fileURLToPath(import.meta.url));
const readSrc = (relativePath) => readFileSync(resolve(testDir, '../../src', relativePath), 'utf8');

test('QA Run #5 Minor: extractTableNumberLabel preserves zone prefixes and pads pure numbers', () => {
  assert.equal(extractTableNumberLabel({ tableNumber: 'SV-02' }), 'SV-02');
  assert.equal(extractTableNumberLabel({ tableNumber: 'T1-02' }), 'T1-02');
  assert.equal(extractTableNumberLabel({ tableNumber: '2' }), '02');
  assert.equal(extractTableNumberLabel({ tableNumber: 'Bàn 05' }), '05');
  assert.equal(extractTableNumberLabel({ tableNumber: 'Table 7' }), '07');
  assert.equal(extractTableNumberLabel({ tableNumber: 'VIP-T1-02' }), 'VIP-T1-02');
  assert.equal(extractTableNumberLabel({ tableNumber: null, tableCode: null, tableId: null }), '--');
});

test('QA Run #5 Minor: getTableLabelSizeClass scales typography by table label length', () => {
  assert.equal(getTableLabelSizeClass('02'), 'text-3xl');
  assert.equal(getTableLabelSizeClass('102'), 'text-3xl');
  assert.equal(getTableLabelSizeClass('SV-02'), 'text-xl sm:text-2xl');
  assert.equal(getTableLabelSizeClass('T1-02'), 'text-xl sm:text-2xl');
  assert.equal(getTableLabelSizeClass('VIP-T1-02'), 'text-base sm:text-lg');
});

test('QA Run #5 Minor: isTableSessionIdMismatch detects stale guest tokens before current-order call', () => {
  assert.equal(
    isTableSessionIdMismatch({
      sessionToken: 'tok-old',
      state: { hasOpenSession: true, sessionId: 567 },
      expectedSessionId: '565',
    }),
    true,
  );
  assert.equal(
    isTableSessionIdMismatch({
      sessionToken: 'tok-ok',
      state: { hasOpenSession: true, sessionId: 567 },
      expectedSessionId: '567',
    }),
    false,
  );
  assert.equal(
    isTableSessionIdMismatch({
      sessionToken: 'tok-no-expected',
      state: { hasOpenSession: true, sessionId: 567 },
      expectedSessionId: null,
    }),
    false,
  );
  assert.equal(
    isTableSessionIdMismatch({
      sessionToken: 'tok-closed',
      state: { hasOpenSession: false, sessionId: null },
      expectedSessionId: '565',
    }),
    false,
  );
  assert.equal(getSessionIdStorageKey('tbl-sv02'), 'qros:table-session-id:tbl-sv02');
});

test('QA Run #5 Minor: SCR-11 compact grid, SCR-27 card, and session queries wire guards cleanly', () => {
  const tableGrid = readSrc('features/table-management/ui/TableGrid.jsx');
  const compactTile = readSrc('features/table-management/ui/CompactTableTile.jsx');
  const serviceCard = readSrc('features/service-requests/ui/ServiceRequestCard.jsx');
  const sessionQueries = readSrc('entities/table/api/tableSessionQueries.js');
  const sessionHook = readSrc('features/customer-menu/model/useCustomerMenuSession.js');

  assert.match(tableGrid, /xl:grid-cols-5 2xl:grid-cols-6/);
  assert.match(compactTile, /flex flex-wrap items-center justify-between/);
  assert.match(compactTile, /title=\{tableTitle\}/);

  assert.match(serviceCard, /from '\.\.\/lib\/tableLabel\.js'/);
  assert.match(serviceCard, /tableLabelSizeClass/);
  assert.doesNotMatch(serviceCard, /replace\(\/\\D\+\/g,\s*''\)/);

  assert.match(sessionQueries, /isTableSessionIdMismatch\(/);
  assert.match(sessionQueries, /if \(sessionToken && state\?\.hasOpenSession && !sessionIdMismatch\)/);
  assert.match(sessionQueries, /!state\.hasOpenSession \|\| sessionIdMismatch/);
  assert.match(sessionHook, /getSessionIdStorageKey/);
  assert.match(sessionHook, /expectedSessionId:\s*storedSessionId \|\| null/);
  assert.match(sessionHook, /persistSessionToken\(startedSession\.sessionToken,\s*startedSession\.sessionId\)/);
});
