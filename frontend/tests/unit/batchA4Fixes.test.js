import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const testDir = dirname(fileURLToPath(import.meta.url));
const readSrc = (relativePath) => readFileSync(resolve(testDir, '../../src', relativePath), 'utf8');

test('REM-014 / BUG-FE-017 & BUG-AG-002: semantic overlay/shadow tokens replace hardcoded hexes', () => {
  const tokens = readSrc('app/styles/tokens.css');
  assert.match(tokens, /--qros-backdrop:/);
  assert.match(tokens, /--qros-modal-shadow:/);
  assert.match(tokens, /--qros-offline-shadow:/);

  const sharedModal = readSrc('shared/ui/SharedModal.jsx');
  assert.match(sharedModal, /bg-\[var\(--qros-backdrop\)\]/);
  assert.match(sharedModal, /shadow-\[var\(--qros-modal-shadow\)\]/);
  assert.doesNotMatch(sharedModal, /#17482A|rgba\(23,72,42/);

  const statusModal = readSrc('shared/ui/StatusModal.jsx');
  assert.match(statusModal, /bg-\[var\(--qros-backdrop\)\]/);
  assert.doesNotMatch(statusModal, /#17482A/);

  const confirmModal = readSrc('shared/ui/ConfirmModal.jsx');
  assert.match(confirmModal, /bg-\[var\(--qros-backdrop\)\]/);
  assert.doesNotMatch(confirmModal, /#17482A/);

  const offlineIndicator = readSrc('shared/ui/OfflineIndicator.jsx');
  assert.match(offlineIndicator, /bg-\[var\(--qros-orange\)\]/);
  assert.match(offlineIndicator, /shadow-\[var\(--qros-offline-shadow\)\]/);
  assert.doesNotMatch(offlineIndicator, /#c4471a|rgba\(196,71,26/);

  const comboCard = readSrc('features/customer-menu/ui/ComboCard.jsx');
  assert.doesNotMatch(comboCard, /bg-\[#FBF5E6\]|text-\[#17482A\]/);
});

test('REM-014B / BUG-AG-004: AdminLayout uses overflow-x-clip to isolate horizontal scroll containers from main/h1', () => {
  const adminLayout = readSrc('widgets/admin-layout/ui/AdminLayout.jsx');
  assert.match(adminLayout, /overflow-x-clip\s+overflow-y-auto/);
  assert.match(adminLayout, /<main[\s\S]*overflow-x-clip/);
  assert.doesNotMatch(adminLayout, /overflow-x-hidden/);
});
