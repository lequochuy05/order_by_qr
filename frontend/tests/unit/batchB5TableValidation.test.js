import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { getErrorDetails } from '@shared/lib/errorMessages.js';
import { en } from '@shared/lib/i18n/locales/en.js';
import { vi } from '@shared/lib/i18n/locales/vi.js';

const testDir = dirname(fileURLToPath(import.meta.url));
const readSrc = (relativePath) => readFileSync(resolve(testDir, '../../src', relativePath), 'utf8');

test('BD-05 / EV-039: getErrorDetails translates backend "must not exceed" messages for tableNumber and area', () => {
  const err = {
    code: 'VALIDATION_ERROR',
    data: {
      code: 'VALIDATION_ERROR',
      message: 'Invalid input data',
      details: {
        tableNumber: 'Table number must not exceed 10 characters',
        area: 'Area must not exceed 50 characters',
      },
    },
  };

  const details = getErrorDetails(err);
  assert.equal(details.tableNumber, 'Số bàn không được vượt quá 10 ký tự.');
  assert.equal(details.area, 'Khu vực không được vượt quá 50 ký tự.');
});

test('BD-05 / EV-039: VI/EN locales define tableNumber validation and helper copy', () => {
  for (const key of ['tableNumberHelp', 'tableNumberRequired', 'tableNumberMaxLength']) {
    assert.ok(vi.tables[key] && vi.tables[key].length > 0, `Missing vi.tables.${key}`);
    assert.ok(en.tables[key] && en.tables[key].length > 0, `Missing en.tables.${key}`);
  }
});

test('BD-05 / EV-039: TableFormModal enforces maxLength={10}, helper text, and client validation > 10 chars', () => {
  const modalSource = readSrc('features/table-management/ui/TableFormModal.jsx');

  assert.match(modalSource, /maxLength=\{10\}/);
  assert.match(modalSource, /copy\.tableNumberHelp/);
  assert.match(modalSource, /trimmedTableNumber\.length > 10/);
  assert.match(modalSource, /copy\.tableNumberRequired/);
  assert.match(modalSource, /copy\.tableNumberMaxLength/);
  assert.match(modalSource, /onClearServerError\?\.\('tableNumber'\)/);
  assert.match(modalSource, /onClearServerError\?\.\('capacity'\)/);
  assert.match(modalSource, /onClearServerError\?\.\('area'\)/);
});

test('BD-05 / EV-039: useTableActions preserves TABLE_NUMBER_EXISTS and maps VALIDATION_ERROR field details', () => {
  const actionsSource = readSrc('features/table-management/model/useTableActions.js');

  assert.match(actionsSource, /import \{ getErrorDetails \} from '@shared\/lib\/errorMessages\.js';/);
  assert.match(actionsSource, /TABLE_NUMBER_EXISTS/);
  assert.match(actionsSource, /e\?\.code === 'VALIDATION_ERROR'/);
  assert.match(actionsSource, /const details = getErrorDetails\(e\);/);
  assert.match(actionsSource, /nextFieldErrors\.tableNumber/);
  assert.match(actionsSource, /nextFieldErrors\.capacity/);
  assert.match(actionsSource, /nextFieldErrors\.area/);
  assert.match(actionsSource, /setFormErrors\(nextFieldErrors\);/);
});
