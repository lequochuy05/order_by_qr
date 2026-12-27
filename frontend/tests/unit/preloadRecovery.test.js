import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  CHUNK_RELOAD_COOLDOWN_MS,
  CHUNK_RELOAD_STORAGE_KEY,
  handleChunkPreloadError,
  registerChunkLoadRecovery,
} from '../../src/app/lib/preloadRecovery.js';

const testDir = dirname(fileURLToPath(import.meta.url));
const readFrontend = (relativePath) => readFileSync(resolve(testDir, '../..', relativePath), 'utf8');

const createMemoryStorage = () => {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
  };
};

test('handleChunkPreloadError reloads once per cooldown window and prevents infinite loops', () => {
  const storage = createMemoryStorage();
  let reloadCount = 0;
  let preventedCount = 0;
  const makeEvent = () => ({ preventDefault: () => { preventedCount += 1; } });

  const first = handleChunkPreloadError(makeEvent(), {
    storage,
    reload: () => { reloadCount += 1; },
    now: () => 100_000,
  });
  assert.equal(first, true);
  assert.equal(reloadCount, 1);
  assert.equal(preventedCount, 1);
  assert.equal(storage.getItem(CHUNK_RELOAD_STORAGE_KEY), '100000');

  const secondWithinCooldown = handleChunkPreloadError(makeEvent(), {
    storage,
    reload: () => { reloadCount += 1; },
    now: () => 100_000 + CHUNK_RELOAD_COOLDOWN_MS - 1,
  });
  assert.equal(secondWithinCooldown, false);
  assert.equal(reloadCount, 1);

  const afterCooldown = handleChunkPreloadError(makeEvent(), {
    storage,
    reload: () => { reloadCount += 1; },
    now: () => 100_000 + CHUNK_RELOAD_COOLDOWN_MS + 1,
  });
  assert.equal(afterCooldown, true);
  assert.equal(reloadCount, 2);
});

test('handleChunkPreloadError fails safely when sessionStorage throws or is unavailable', () => {
  const brokenStorage = {
    getItem: () => { throw new Error('blocked'); },
    setItem: () => { throw new Error('blocked'); },
  };
  let reloaded = false;
  assert.equal(handleChunkPreloadError({}, { storage: brokenStorage, reload: () => { reloaded = true; } }), false);
  assert.equal(handleChunkPreloadError({}, { storage: null, reload: () => { reloaded = true; } }), false);
  assert.equal(reloaded, false);
});

test('main.jsx registers vite:preloadError listener and vercel.json excludes /assets/ from SPA rewrite', () => {
  const listeners = new Map();
  const fakeWindow = {
    addEventListener: (name, fn) => listeners.set(name, fn),
    removeEventListener: (name) => listeners.delete(name),
  };
  const cleanup = registerChunkLoadRecovery(fakeWindow);
  assert.equal(listeners.has('vite:preloadError'), true);
  cleanup();
  assert.equal(listeners.has('vite:preloadError'), false);

  const mainJsx = readFrontend('src/app/main.jsx');
  assert.match(mainJsx, /registerChunkLoadRecovery\(\)/);

  const vercel = JSON.parse(readFrontend('vercel.json'));
  const spaFallback = vercel.rewrites.find((rule) => rule.destination === '/index.html');
  assert.ok(spaFallback);
  assert.match(spaFallback.source, /\?!assets\//);
});
