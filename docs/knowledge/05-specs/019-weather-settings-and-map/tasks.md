# Tasks — Spec 019: Configurable Restaurant Weather Coordinates, Map Picker & Widget Toggle

## Group 1 — Database & Migration
- [x] Create `backend/src/main/resources/db/migration/V1.32__Add_Weather_Settings.sql`.
- [x] Verify schema compatibility with Hibernate `ddl-auto: validate` via `PostgresFlywayAndDomainIT`.

## Group 2 — Backend & Tests
- [x] Remove hardcoded `15.8468` / `108.1023` from `AppProperties.java`, `application.yml`, and `.env.example`.
- [x] Update `SystemSettings`, `SystemSettingsUpdateRequest`, `SystemSettingsResponse`, `PublicSettingsResponse`, `SystemSettingsMapper`, `SystemSettingsController`, `SystemSettingsService`.
- [x] Update `PublicWeatherService` to read `SystemSettingsService`, cache by coordinate key, and invalidate on `SettingsChangeEvent`.
- [x] Update & expand `PublicWeatherServiceTest`, `SystemSettingsUpdateRequestTest`, `SystemSettingsServiceTest`, `Group4SecurityHardeningTest`, `AiMerchandisingServiceTest`.
- [x] Add `GET /api/v1/settings/geocode` (`SettingsGeocodeService` Photon + Open-Meteo fallback, `ADMIN`-only, `settings:geocode` `30/1m`) + `SettingsGeocodeServiceTest`.
- [x] Run `mvn -f backend/pom.xml spotless:apply` and `mvn -f backend/pom.xml --batch-mode verify`.

## Group 3 — Frontend & Tests
- [x] Update CSP (`worker-src`, `connect-src`, `img-src` OpenFreeMap Liberty, remove `tile.openstreetmap.de`, `tile.openstreetmap.org`, and Esri) and `Permissions-Policy` (`geolocation=(self)`) in `frontend/vercel.json` and `frontend/nginx.conf`.
- [x] Add `weather` query keys and invalidate on `/topic/settings` in `WebSocketInvalidator.jsx`.
- [x] Update `settingsStore.js`, `restaurantSettings.js`, `useRestaurantWeather.js`, and `CustomerMenu.jsx`.
- [x] Install `maplibre-gl`, split lazy chunk `vendor-maplibre` (excluded from Workbox precache), remove legacy `RasterFallbackMap.jsx` + raster helpers, and show an error/retry state with Google Maps link and attribution when MapLibre fails to load.
- [x] Implement 3-tier geolocation accuracy guard (`> 1000m` reject + yellow warning toast in `km`, `200m < accuracy <= 1000m` apply + warning toast, `<= 200m` apply + success toast, `maximumAge: 0`, no distance-based province inference) + Núi Thành test and Address Search UI ("Tìm theo địa chỉ" + "Dùng địa chỉ quán ở trên").
- [x] Verify address search, 3-tier geolocation accuracy toasts, and live MapLibre rendering in Playwright.
- [x] Update `settingsConstants.js`, `settingsUtils.js`, `RestaurantSettingsTab.jsx`, `CustomerMenuSettingsTab.jsx`, and `SettingsManagement.jsx`.
- [x] Update `restaurantSettings.test.js` & `group3TotpHardening.test.js`, create `weatherSettings.test.js`, and register in `run-tests.js`.
- [x] Run `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`.

## Group 4 — Verification, QA Handoff & Change Proposal
- [x] Confirm `git status -sb` stays clean of unintended modifications to source docs and pre-existing dirty files.
- [x] Close `spec.md` to `Archived` and sync approved Change Proposal into Knowledge docs.
- [x] Deliver Change Proposal covering `SCR-05`, `SCR-26`, `BR-22`, `US-024`, `SYSTEM_DESIGN.md`, and `KNOWLEDGE_HUB.md`.
