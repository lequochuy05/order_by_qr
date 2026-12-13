import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const testDir = dirname(fileURLToPath(import.meta.url));
const readSrc = (relativePath) => readFileSync(resolve(testDir, '../../src', relativePath), 'utf8');

test('GC-REM-03 / BUG-AG-006: KitchenToolbar allows mobile wrapping so Out of Stock and Refresh buttons never overlap at 360px', () => {
  const toolbarSource = readSrc('features/kitchen-board/ui/KitchenToolbar.jsx');

  // Segmented control uses !grid on mobile (overriding .qros-admin-seg inline-flex) and sm:!inline-flex on >=640px
  assert.match(toolbarSource, /qros-admin-seg !grid w-full grid-cols-2 !p-1 sm:!inline-flex sm:w-auto/);

  // Mobile action row wraps cleanly below sm while staying single-row from sm upward
  assert.match(toolbarSource, /flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:flex-nowrap/);
  assert.match(toolbarSource, /flex min-w-0 flex-1 flex-wrap items-center gap-2 sm:flex-initial sm:flex-nowrap/);

  // Out-of-stock button keeps min-w-0 and readable non-overlapping layout
  assert.match(toolbarSource, /onClick=\{onOpenQuick86\}[\s\S]*min-w-0 shrink-0/);
  assert.doesNotMatch(toolbarSource, /onClick=\{onOpenQuick86\}[\s\S]*className="[^"]*\bflex-1\b/);
});
