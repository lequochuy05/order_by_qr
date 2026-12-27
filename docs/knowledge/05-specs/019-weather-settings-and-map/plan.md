# Plan — Spec 019: Configurable Restaurant Weather Coordinates, Map Picker & Widget Toggle

## 1. Migration
- `backend/src/main/resources/db/migration/V1.32__Add_Weather_Settings.sql` — add `show_weather_widget`, `weather_location_name`, `weather_latitude`, `weather_longitude` to `system_settings`.

## 2. Backend Changes
- `backend/src/main/java/com/qros/shared/config/AppProperties.java` — remove `Weather.lat` & `Weather.lon`.
- `backend/src/main/resources/application.yml` — remove `app.weather.lat` & `app.weather.lon`.
- `.env.example` — remove `APP_WEATHER_LAT` & `APP_WEATHER_LON`, update comment.
- `backend/src/main/java/com/qros/modules/settings/model/SystemSettings.java` — map 4 new columns.
- `backend/src/main/java/com/qros/modules/settings/dto/request/SystemSettingsUpdateRequest.java` — add fields, bounds validation, `@AssertTrue` rules (English messages).
- `backend/src/main/java/com/qros/modules/settings/dto/response/SystemSettingsResponse.java` — add 4 fields.
- `backend/src/main/java/com/qros/modules/settings/dto/response/PublicSettingsResponse.java` — add `Boolean showWeatherWidget` only (`SEC-13`).
- `backend/src/main/java/com/qros/modules/settings/mapper/SystemSettingsMapper.java` — map new fields.
- `backend/src/main/java/com/qros/modules/settings/controller/SystemSettingsController.java` — forward new fields in `maskWifiPassword`.
- `backend/src/main/java/com/qros/modules/settings/service/SystemSettingsService.java` — update `toDetachedEntity` & `SETTING_FIELD_DIFFS`.
- `backend/src/main/java/com/qros/modules/publicapi/service/PublicWeatherService.java` — read settings from `SystemSettingsService`, coordinate-keyed cache, `SettingsChangeEvent` invalidation.
- `backend/src/main/java/com/qros/modules/settings/dto/response/GeocodeResultResponse.java` & `service/SettingsGeocodeService.java` — server-side Photon + Open-Meteo geocoding proxy.
- `backend/src/main/java/com/qros/core/config/security/SecurityRoutes.java` — register `GET /api/v1/settings/geocode` in `ADMIN_GET`.
- Tests: `PublicWeatherServiceTest.java`, `SettingsGeocodeServiceTest.java`, `SystemSettingsUpdateRequestTest.java`, `SystemSettingsServiceTest.java`, `Group4SecurityHardeningTest.java`, `AiMerchandisingServiceTest.java`.

## 3. Frontend Changes
- `frontend/vite.config.js` — split `maplibre-gl` into `vendor-maplibre` chunk and exclude `vendor-maplibre-*` / `MapLibreLocationMap-*` from Workbox precache.
- `frontend/vercel.json`, `frontend/nginx.conf` — allow `https://tiles.openfreemap.org` (`connect-src`, `img-src`), `worker-src 'self' blob:; child-src 'self' blob:`, remove legacy raster hosts (`tile.openstreetmap.de`, `tile.openstreetmap.org`) and Esri, and change `geolocation=()` → `geolocation=(self)`.
- `frontend/src/shared/api/queryKeys.js` — add `weather` keys.
- `frontend/src/app/WebSocketInvalidator.jsx` — invalidate `queryKeys.weather.all` on `/topic/settings`.
- `frontend/src/entities/settings/model/settingsStore.js` — add 4 weather fields.
- `frontend/src/features/customer-menu/lib/restaurantSettings.js` — add `showWeatherWidget: false`.
- `frontend/src/features/customer-menu/model/useRestaurantWeather.js` — add `{ enabled = false }` gating and mask stale data when disabled.
- `frontend/src/features/customer-menu/ui/CustomerMenu.jsx` — gate weather query on `Boolean(menuData) && restaurantSettings.showWeatherWidget === true`.
- `frontend/src/shared/lib/toast.js` & `frontend/src/app/styles/admin-shell.css` — add `showWarningToast` with `.qros-toast--warning` using `var(--qros-warning-bg)` and `var(--qros-ink)`.
- `frontend/src/features/settings-management/lib/vietnamLocations.js` — official 34 Vietnam provinces/cities (post-01/07/2025), coordinate helpers, `MAP_STYLE_URL` (OpenFreeMap Liberty), and `buildGoogleMapsExternalUrl` (legacy raster config, Web Mercator helpers, and `buildOsmExternalUrl` removed).
- `frontend/src/features/settings-management/ui/components/LocationMapPicker.jsx` — lazy-loaded wrapper (`React.lazy` + `ErrorBoundary` + `Suspense`) showing an accessible error state with retry button, external Google Maps link, and attribution on WebGL/style/chunk failure.
- `frontend/src/features/settings-management/ui/components/MapLibreLocationMap.jsx` — `maplibre-gl` vector map with QROS pin marker, click-to-pin, zoom +/-, recenter, Google Maps link, and attribution.
- `frontend/src/features/settings-management/lib/settingsConstants.js` — defaults, `SETTINGS_FIELD_TO_TAB`, VI/EN copy (including 3-tier geolocation accuracy messages and map error/retry copy).
- `frontend/src/features/settings-management/lib/settingsUtils.js` — `toSettingsPayload`, `applyCoordinatesToSettings`, and `evaluateGeolocationAccuracy`.
- `frontend/src/features/settings-management/ui/tabs/RestaurantSettingsTab.jsx` — location & map settings group.
- `frontend/src/features/settings-management/ui/tabs/CustomerMenuSettingsTab.jsx` — `showWeatherWidget` toggle & missing-coordinates warning CTA.
- `frontend/src/features/settings-management/ui/SettingsManagement.jsx` — validation, error clearing, prop wiring.
- Tests: update `restaurantSettings.test.js`, add `weatherSettings.test.js`, register in `frontend/tests/run-tests.js`.

## 4. Constitution Compliance Check
- **ArchUnit DAG / no cross-repo:** `publicapi` depends only on `SystemSettingsService` (service boundary already used by `PublicCatalogService`).
- **Backend message language:** All validation/error/audit messages strictly English.
- **Database migrations:** Additive `V1.32__Add_Weather_Settings.sql` only; never modify `V1`..`V1.31`.
- **FSD & Design Tokens:** Zero cross-slice feature imports, semantic `var(--qros-*)` tokens, zero hardcoded hex colors, zero new npm packages.
- **i18n:** Complete VI & EN copy.
