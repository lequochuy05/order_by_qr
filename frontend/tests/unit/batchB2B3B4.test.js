import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { en } from '@shared/lib/i18n/locales/en.js';
import { vi } from '@shared/lib/i18n/locales/vi.js';

const testDir = dirname(fileURLToPath(import.meta.url));
const readSrc = (relativePath) => readFileSync(resolve(testDir, '../../src', relativePath), 'utf8');

test('BD-02 / BUG-FE-006: VI/EN analytics copy distinguishes Net Revenue from Gross Item Revenue', () => {
  for (const key of [
    'netRevenueLabel',
    'netRevenueHelp',
    'grossItemRevenueLabel',
    'grossItemRevenueHelp',
    'grossRevenueCol',
  ]) {
    assert.ok(vi.analytics[key]?.length > 0, `Missing vi.analytics.${key}`);
    assert.ok(en.analytics[key]?.length > 0, `Missing en.analytics.${key}`);
  }

  const revSource = readSrc('features/analytics/ui/RevenueStats.jsx');
  const topSource = readSrc('features/analytics/ui/TopDishesStats.jsx');
  const tableSource = readSrc('features/analytics/ui/TopDishesTableSection.jsx');
  const dataTableSource = readSrc('shared/ui/DataTable.jsx');

  assert.match(revSource, /analyticsCopy\.netRevenueLabel/);
  assert.match(revSource, /analyticsCopy\.netRevenueHelp/);
  assert.match(topSource, /analyticsCopy\.grossItemRevenueLabel/);
  assert.match(topSource, /analyticsCopy\.grossItemRevenueHelp/);
  assert.match(tableSource, /label:\s*analyticsCopy\.grossRevenueCol/);
  assert.match(tableSource, /title:\s*analyticsCopy\.grossItemRevenueHelp/);
  assert.match(dataTableSource, /title=\{col\.title\}/);
});

test('BD-03 / EV-034: BomRecipeTable clarifies available stock excludes reserved quantity while keeping formatting', () => {
  const source = readSrc('entities/inventory/ui/BomRecipeTable.jsx');

  assert.match(source, /Available \(excl\. reserved\)/);
  assert.match(source, /Khả dụng \(đã trừ giữ chỗ\)/);
  assert.match(source, /formatNumber\(row\.availableQuantity\)/);
  assert.match(source, /row\.unit/);
});

test('BD-04 / EV-036: MenuListView and MenuCard align role="switch" aria-label and title to current availability status (VI/EN)', () => {
  assert.equal(vi.menu.availableStatus, 'Đang mở bán');
  assert.equal(vi.menu.outOfStockStatus, 'Hết món');
  assert.equal(en.menu.availableStatus, 'Available');
  assert.equal(en.menu.outOfStockStatus, 'Out of stock');

  const listSource = readSrc('features/menu-management/ui/MenuListView.jsx');
  assert.match(listSource, /useTranslation\('menu'\)/);
  assert.match(listSource, /aria-checked=\{isSwitchOn\}/);
  assert.match(listSource, /aria-label=\{`\$\{item\.name\}: \$\{statusLabel\}`\}/);
  assert.match(listSource, /title=\{statusLabel\}/);
  assert.doesNotMatch(listSource, /Đánh dấu hết món/);

  const cardSource = readSrc('features/menu-management/ui/MenuCard.jsx');
  assert.match(cardSource, /useTranslation\('menu'\)/);
  assert.match(cardSource, /aria-label=\{`\$\{item\.name\}: \$\{statusLabel\}`\}/);
  assert.match(cardSource, /title=\{statusLabel\}/);
});
