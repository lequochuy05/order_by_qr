import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { escapeCsvValue } from '../../src/features/analytics/lib/csvUtils.js';
import { resolveBrokerUrl } from '../../src/shared/lib/websocket.js';

const testDir = dirname(fileURLToPath(import.meta.url));
const readRoot = (relativePath) => readFileSync(resolve(testDir, '../..', relativePath), 'utf8');

test('resolveBrokerUrl converts http(s) and relative paths to native ws(s) URLs', () => {
  assert.equal(resolveBrokerUrl('wss://api.wqros.app/ws', null), 'wss://api.wqros.app/ws');
  assert.equal(resolveBrokerUrl('https://api.wqros.app/ws', null), 'wss://api.wqros.app/ws');
  assert.equal(resolveBrokerUrl('http://localhost:8080/ws', null), 'ws://localhost:8080/ws');
  assert.equal(
    resolveBrokerUrl('/ws', { protocol: 'https:', host: 'app.wqros.app' }),
    'wss://app.wqros.app/ws',
  );
  assert.equal(
    resolveBrokerUrl('ws', { protocol: 'http:', host: 'localhost:5173' }),
    'ws://localhost:5173/ws',
  );
});

test('escapeCsvValue neutralizes spreadsheet formula injection prefixes and escapes quotes', () => {
  assert.equal(escapeCsvValue('=HYPERLINK("https://evil.example")'), '"\'=HYPERLINK(""https://evil.example"")"');
  assert.equal(escapeCsvValue('+1+2'), '"\'+1+2"');
  assert.equal(escapeCsvValue('-100'), '"\'-100"');
  assert.equal(escapeCsvValue('@SUM(A1:A2)'), '"\'@SUM(A1:A2)"');
  assert.equal(escapeCsvValue('  =1+1'), '"\'  =1+1"');
  assert.equal(escapeCsvValue('\tcmd'), '"\'\tcmd"');
  assert.equal(escapeCsvValue('Phở "Bò" Đặc Biệt'), '"Phở ""Bò"" Đặc Biệt"');
});

test('frontend removes dead third-party domains, Google Fonts CDN, and SockJS', () => {
  const pkg = JSON.parse(readRoot('package.json'));
  assert.equal(pkg.dependencies['sockjs-client'], undefined);
  assert.ok(pkg.dependencies['@fontsource/anton']);
  assert.ok(pkg.dependencies['@fontsource/lobster']);
  assert.ok(pkg.dependencies['@fontsource/montserrat']);
  assert.equal(pkg.overrides['websocket-driver'], undefined);

  const indexHtml = readRoot('index.html');
  assert.doesNotMatch(indexHtml, /fonts\.googleapis\.com|fonts\.gstatic\.com/);

  for (const configFile of ['vercel.json', 'nginx.conf']) {
    const content = readRoot(configFile);
    assert.doesNotMatch(
      content,
      /ui-avatars\.com|images\.unsplash\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|api\.open-meteo\.com/,
      `${configFile} should not allow removed third-party domains in CSP`,
    );
  }

  const viteConfig = readRoot('vite.config.js');
  assert.doesNotMatch(viteConfig, /ui-avatars|sockjs-client|CACHEABLE_PUBLIC_API_PATHS/);
  assert.doesNotMatch(readRoot('vercel.json'), /navigate-to/);
  assert.doesNotMatch(readRoot('nginx.conf'), /navigate-to/);

  const tableService = readRoot('src/entities/table/api/tableService.js');
  const srService = readRoot('src/entities/service-request/api/serviceRequestService.js');
  const publicMenuService = readRoot('src/entities/public-menu/api/publicMenuService.js');
  assert.doesNotMatch(tableService, /params:\s*\{\s*sessionToken/);
  assert.doesNotMatch(srService, /params:\s*\{\s*sessionToken/);
  assert.doesNotMatch(publicMenuService, /params:\s*\{\s*sessionToken/);
  assert.match(tableService, /sessionHeaderConfig\(sessionToken\)/);
  assert.match(publicMenuService, /getWeather:\s*\(\)\s*=>\s*api\.get\('\/public\/weather'\)/);
});
