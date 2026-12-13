import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { QROS_CHART_COLORS, QROS_CHART_THEME } from '../../src/shared/lib/chartTheme.js';
import {
  FORM_CONTROL_CLASS,
  FORM_CONTROL_ERROR_CLASS,
  FORM_CONTROL_NORMAL_CLASS,
  FORM_LABEL_CLASS,
} from '../../src/shared/ui/form/formStyles.js';

const testDir = dirname(fileURLToPath(import.meta.url));
const readSrc = (relativePath) => readFileSync(resolve(testDir, '../../src', relativePath), 'utf8');

test('form labels share the compact uppercase QROS typography contract', () => {
  assert.match(FORM_LABEL_CLASS, /uppercase/);
  assert.match(FORM_LABEL_CLASS, /tracking-\[0\.14em\]/);
  assert.match(FORM_LABEL_CLASS, /text-\[var\(--qros-muted\)\]/);
});

test('form controls share QROS 12px radius, spacing, and disabled states', () => {
  assert.match(FORM_CONTROL_CLASS, /rounded-\[12px\]/);
  assert.match(FORM_CONTROL_CLASS, /min-h-\[44px\]/);
  assert.match(FORM_CONTROL_CLASS, /bg-\[var\(--qros-cream\)\]/);
  assert.match(FORM_CONTROL_CLASS, /disabled:cursor-not-allowed/);
});

test('normal form controls use the QROS forest/lime focus treatment', () => {
  assert.match(FORM_CONTROL_NORMAL_CLASS, /border-\[var\(--qros-line\)\]/);
  assert.match(FORM_CONTROL_NORMAL_CLASS, /focus:border-\[var\(--qros-forest\)\]/);
  assert.match(FORM_CONTROL_NORMAL_CLASS, /focus:ring-\[var\(--qros-lime\)\]\/45/);
});

test('invalid form controls use the QROS orange-red error treatment', () => {
  assert.match(FORM_CONTROL_ERROR_CLASS, /border-\[var\(--qros-orange\)\]/);
  assert.match(FORM_CONTROL_ERROR_CLASS, /ring-\[var\(--qros-orange\)\]\/15/);
});

test('tokens.css defines unified color, chart series, layout, elevation, and motion tokens in Light and Dark', () => {
  const tokens = readSrc('app/styles/tokens.css');
  for (const token of [
    '--qros-chart-series-1',
    '--qros-chart-series-8',
    '--qros-chart-neutral',
    '--qros-skeleton-bg',
    '--qros-backdrop-page',
    '--qros-surface-muted',
    '--qros-warning-bg',
    '--qros-radius-sm',
    '--qros-radius-pill',
    '--qros-shadow-floating',
    '--qros-z-drawer',
    '--qros-text-kpi',
    '--qros-tracking-label',
    '--qros-duration-fast',
  ]) {
    assert.match(tokens, new RegExp(`${token}:`));
  }
  const darkBlock = tokens.slice(tokens.indexOf('.dark {'));
  assert.match(darkBlock, /--qros-chart-series-1:/);
  assert.match(darkBlock, /--qros-chart-neutral:/);
  assert.match(darkBlock, /--qros-skeleton-bg:/);
  assert.match(darkBlock, /--qros-shadow-floating:/);
});

test('chartTheme uses semantic CSS custom properties instead of hardcoded hexes', () => {
  assert.equal(QROS_CHART_COLORS.length, 8);
  for (const c of QROS_CHART_COLORS) {
    assert.match(c, /^var\(--qros-chart-series-\d\)$/);
  }
  assert.equal(QROS_CHART_THEME.neutralStroke, 'var(--qros-chart-neutral)');
  assert.equal(QROS_CHART_THEME.axisColor, 'var(--qros-muted)');
});

test('shared UI exports consolidated DataTable, FilterChip, SegmentedTabs, and StatusBadge primitives', () => {
  const barrel = readSrc('shared/ui/index.js');
  assert.match(barrel, /DataTable/);
  assert.match(barrel, /FilterChip/);
  assert.match(barrel, /FilterChipGroup/);
  assert.match(barrel, /SegmentedTabs/);
  assert.match(barrel, /StatusBadge/);

  const statusModal = readSrc('shared/ui/StatusModal.jsx');
  assert.match(statusModal, /h-11 w-11/);
  assert.doesNotMatch(statusModal, /h-9 w-9/);

  const checkboxCard = readSrc('shared/ui/form/CheckboxCard.jsx');
  assert.match(checkboxCard, /tone = 'forest'/);
  assert.match(checkboxCard, /indigo: FOREST_TONE/);

  const saveButton = readSrc('shared/ui/SaveButton.jsx');
  assert.match(saveButton, /size = 'md'/);
  assert.match(saveButton, /lg:/);
});
