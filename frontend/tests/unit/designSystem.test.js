import assert from 'node:assert/strict';
import test from 'node:test';

import {
  FORM_CONTROL_CLASS,
  FORM_CONTROL_ERROR_CLASS,
  FORM_CONTROL_NORMAL_CLASS,
  FORM_LABEL_CLASS,
} from '../../src/shared/ui/form/formStyles.js';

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
