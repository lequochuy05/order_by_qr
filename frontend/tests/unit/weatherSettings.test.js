import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  MAP_STYLE_URL,
  VIETNAM_LOCATIONS,
  buildGoogleMapsExternalUrl,
  findMatchingVietnamLocation,
  formatCoordinate,
  isValidLatitude,
  isValidLongitude,
  parseCoordinate,
} from '../../src/features/settings-management/lib/vietnamLocations.js';
import {
  applyCoordinatesToSettings,
  evaluateGeolocationAccuracy,
  hasSettingsChanges,
  normalizeSettings,
  toSettingsPayload,
} from '../../src/features/settings-management/lib/settingsUtils.js';

const testDir = dirname(fileURLToPath(import.meta.url));
const readRepo = (relativePath) => readFileSync(resolve(testDir, '../../..', relativePath), 'utf8');
const readFrontend = (relativePath) => readFileSync(resolve(testDir, '../..', relativePath), 'utf8');

test('vietnamLocations lists the official 34 post-01/07/2025 provinces/cities with accurate centers', () => {
  assert.equal(VIETNAM_LOCATIONS.length, 34);
  const codes = new Set();
  for (const loc of VIETNAM_LOCATIONS) {
    assert.ok(loc.code && loc.nameVi && loc.nameEn);
    assert.equal(codes.has(loc.code), false, `duplicate code ${loc.code}`);
    codes.add(loc.code);
    assert.equal(isValidLatitude(loc.lat), true, `invalid lat for ${loc.code}`);
    assert.equal(isValidLongitude(loc.lon), true, `invalid lon for ${loc.code}`);
  }

  // Major hubs & post-merger administrative centers (Nghị quyết 202/2025/QH15 & 60-NQ/TW)
  const byCode = new Map(VIETNAM_LOCATIONS.map((loc) => [loc.code, loc]));
  assert.equal(byCode.get('GL')?.lat, 13.782); // Quy Nhơn
  assert.equal(byCode.get('QT')?.lat, 17.4689); // Đồng Hới
  assert.equal(byCode.get('AG')?.lat, 10.0125); // Rạch Giá
  assert.equal(byCode.get('LCA')?.lat, 21.7168); // Yên Bái
  assert.equal(byCode.get('BN')?.lat, 21.2819); // Bắc Giang
  assert.equal(byCode.get('DT')?.lat, 10.36); // Mỹ Tho
  assert.equal(byCode.get('TN')?.lat, 10.5359); // Tân An

  assert.equal(findMatchingVietnamLocation(16.0544, 108.2022)?.code, 'DN');
  assert.equal(findMatchingVietnamLocation(21.0278, 105.8342)?.code, 'HN');
  assert.equal(findMatchingVietnamLocation(null, 105.8342), null);
});

test('geolocation/map updates at Núi Thành (15.4333, 108.65) never infer Quảng Ngãi or overwrite location name', () => {
  // Núi Thành is administratively in Đà Nẵng post-01/07/2025, though closer to Quảng Ngãi center.
  const nuiThanh = { lat: 15.4333, lon: 108.65 };
  assert.equal(findMatchingVietnamLocation(nuiThanh.lat, nuiThanh.lon), null);

  const withCustomName = applyCoordinatesToSettings(
    {
      ...normalizeSettings({}),
      weatherLocationName: 'Núi Thành, Đà Nẵng',
      weatherLatitude: '16.0544',
      weatherLongitude: '108.2022',
    },
    nuiThanh,
  );
  assert.equal(withCustomName.weatherLatitude, '15.4333');
  assert.equal(withCustomName.weatherLongitude, '108.65');
  assert.equal(withCustomName.weatherLocationName, 'Núi Thành, Đà Nẵng');

  const withEmptyName = applyCoordinatesToSettings(normalizeSettings({}), nuiThanh);
  assert.equal(withEmptyName.weatherLatitude, '15.4333');
  assert.equal(withEmptyName.weatherLongitude, '108.65');
  assert.equal(withEmptyName.weatherLocationName, '');

  const locationsSource = readFrontend(
    'src/features/settings-management/lib/vietnamLocations.js',
  );
  assert.doesNotMatch(locationsSource, /findNearestVietnamLocation/);

  const restaurantTab = readFrontend(
    'src/features/settings-management/ui/tabs/RestaurantSettingsTab.jsx',
  );
  assert.doesNotMatch(restaurantTab, /findNearestVietnamLocation/);
  assert.match(restaurantTab, /applyCoordinates\(\{\s*lat:\s*latitude,\s*lon:\s*longitude\s*\}\)/);
  assert.match(
    restaurantTab,
    /onSelectCoordinates=\{\(\{\s*lat,\s*lon\s*\}\)\s*=>\s*applyCoordinates\(\{\s*lat,\s*lon\s*\}\)\}/,
  );
});

test('coordinate parsing and validation helpers handle empty and out-of-range inputs', () => {
  assert.equal(parseCoordinate(''), null);
  assert.equal(parseCoordinate('  '), null);
  assert.equal(parseCoordinate(null), null);
  assert.equal(parseCoordinate('abc'), null);
  assert.equal(parseCoordinate('16.054400'), 16.0544);
  assert.equal(formatCoordinate('16.05440012', 6), '16.0544');
  assert.equal(isValidLatitude(-90), true);
  assert.equal(isValidLatitude(90), true);
  assert.equal(isValidLatitude(90.01), false);
  assert.equal(isValidLongitude(-180), true);
  assert.equal(isValidLongitude(180), true);
  assert.equal(isValidLongitude(180.01), false);
});

test('evaluateGeolocationAccuracy enforces 3-tier accuracy thresholds', () => {
  assert.deepEqual(evaluateGeolocationAccuracy(1500), {
    level: 'rejected',
    shouldApply: false,
    accuracyKm: 1.5,
  });
  assert.deepEqual(evaluateGeolocationAccuracy(1001), {
    level: 'rejected',
    shouldApply: false,
    accuracyKm: 1,
  });
  assert.deepEqual(evaluateGeolocationAccuracy(1000), {
    level: 'approximate',
    shouldApply: true,
    accuracyMeters: 1000,
  });
  assert.deepEqual(evaluateGeolocationAccuracy(500), {
    level: 'approximate',
    shouldApply: true,
    accuracyMeters: 500,
  });
  assert.deepEqual(evaluateGeolocationAccuracy(201), {
    level: 'approximate',
    shouldApply: true,
    accuracyMeters: 201,
  });
  assert.deepEqual(evaluateGeolocationAccuracy(200), {
    level: 'precise',
    shouldApply: true,
    accuracyMeters: 200,
  });
  assert.deepEqual(evaluateGeolocationAccuracy(25), {
    level: 'precise',
    shouldApply: true,
    accuracyMeters: 25,
  });
  assert.deepEqual(evaluateGeolocationAccuracy(undefined), {
    level: 'precise',
    shouldApply: true,
    accuracyMeters: null,
  });
});

test('MapLibre style URL and external Google Maps URL use HTTPS', () => {
  assert.equal(MAP_STYLE_URL, 'https://tiles.openfreemap.org/styles/liberty');
  assert.equal(
    buildGoogleMapsExternalUrl(16.0544, 108.2022),
    'https://www.google.com/maps/search/?api=1&query=16.054400,108.202200',
  );
  assert.equal(
    buildGoogleMapsExternalUrl(null, null),
    'https://www.google.com/maps/@16.0471,108.2068,5z',
  );
});

test('settingsUtils normalizes, serializes, and diffs weather settings', () => {
  const base = normalizeSettings({});
  assert.equal(base.showWeatherWidget, false);
  assert.equal(base.weatherLocationName, '');
  assert.equal(base.weatherLatitude, '');
  assert.equal(base.weatherLongitude, '');

  const payload = toSettingsPayload(base);
  assert.equal(payload.showWeatherWidget, false);
  assert.equal(payload.weatherLocationName, null);
  assert.equal(payload.weatherLatitude, null);
  assert.equal(payload.weatherLongitude, null);

  const updated = {
    ...base,
    showWeatherWidget: true,
    weatherLocationName: '  Đà Nẵng  ',
    weatherLatitude: '16.0544',
    weatherLongitude: '108.2022',
  };
  assert.equal(hasSettingsChanges(updated, base), true);
  const updatedPayload = toSettingsPayload(updated);
  assert.equal(updatedPayload.showWeatherWidget, true);
  assert.equal(updatedPayload.weatherLocationName, 'Đà Nẵng');
  assert.equal(updatedPayload.weatherLatitude, 16.0544);
  assert.equal(updatedPayload.weatherLongitude, 108.2022);
});

test('weather widget is gated, MapLibre is lazy-loaded without raster fallback, CSP cleaned, and Esri/hardcoded coords removed', () => {
  const customerMenu = readFrontend('src/features/customer-menu/ui/CustomerMenu.jsx');
  assert.match(
    customerMenu,
    /useRestaurantWeather\(\{\s*enabled:\s*Boolean\(menuData\)\s*&&\s*restaurantSettings\.showWeatherWidget === true,?\s*\}\)/,
  );

  const mapPicker = readFrontend(
    'src/features/settings-management/ui/components/LocationMapPicker.jsx',
  );
  assert.match(mapPicker, /lazy\(\(\)\s*=>\s*import\('\.\/MapLibreLocationMap\.jsx'\)\)/);
  assert.doesNotMatch(mapPicker, /RasterFallbackMap/);
  assert.match(mapPicker, /mapLoadError/);
  assert.match(mapPicker, /mapRetry/);
  assert.doesNotMatch(mapPicker, /buildOsmExternalUrl|mapOpenExternal/);
  assert.match(mapPicker, /buildGoogleMapsExternalUrl/);
  assert.match(mapPicker, /mapOpenGoogleMaps/);
  assert.match(mapPicker, /© OpenStreetMap contributors · OpenFreeMap/);
  const mapLibreMap = readFrontend(
    'src/features/settings-management/ui/components/MapLibreLocationMap.jsx',
  );
  assert.doesNotMatch(mapLibreMap, /buildOsmExternalUrl|mapOpenExternal/);
  assert.match(mapLibreMap, /buildGoogleMapsExternalUrl/);
  assert.match(mapLibreMap, /mapOpenGoogleMaps/);
  assert.match(mapLibreMap, /© OpenStreetMap contributors · OpenFreeMap/);
  assert.equal(
    existsSync(
      resolve(
        testDir,
        '../../src/features/settings-management/ui/components/RasterFallbackMap.jsx',
      ),
    ),
    false,
  );

  const viteConfig = readFrontend('vite.config.js');
  assert.match(viteConfig, /vendor-maplibre/);
  assert.match(viteConfig, /MapLibreLocationMap-\*\.js/);

  for (const configFile of ['vercel.json', 'nginx.conf']) {
    const content = readFrontend(configFile);
    assert.match(content, /https:\/\/tiles\.openfreemap\.org/);
    assert.match(content, /connect-src[^;"]*https:\/\/tiles\.openfreemap\.org/);
    assert.match(content, /img-src[^;"]*https:\/\/tiles\.openfreemap\.org/);
    assert.match(content, /worker-src 'self' blob:/);
    assert.doesNotMatch(content, /tile\.openstreetmap\.de/);
    assert.doesNotMatch(content, /tile\.openstreetmap\.org/);
    assert.doesNotMatch(content, /arcgisonline\.com/);
    assert.doesNotMatch(content, /cartocdn\.com/);
    assert.match(content, /geolocation=\(self\)/);
  }

  const appYml = readRepo('backend/src/main/resources/application.yml');
  const appProps = readRepo('backend/src/main/java/com/qros/shared/config/AppProperties.java');
  assert.doesNotMatch(appYml, /15\.8468|108\.1023/);
  assert.doesNotMatch(appProps, /15\.8468|108\.1023/);

  const restaurantTab = readFrontend(
    'src/features/settings-management/ui/tabs/RestaurantSettingsTab.jsx',
  );
  assert.match(restaurantTab, /maximumAge:\s*0/);
  assert.match(restaurantTab, /settingsService\.geocodeAddress/);
  assert.match(restaurantTab, /evaluateGeolocationAccuracy/);
  assert.match(restaurantTab, /showWarningToast/);
  assert.match(restaurantTab, /geolocationRejectedTooInaccurate/);
  assert.match(restaurantTab, /geolocationSuccessApprox/);
});
