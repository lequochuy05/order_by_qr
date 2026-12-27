# Spec 019 — Configurable Restaurant Weather Coordinates, Map Picker & Widget Toggle

- **Type:** `New Feature / Configuration Enhancement (Nhánh A — Full SDD)`
- **Status:** `Archived`
- **Branch:** `feat/weather-settings`
- **Source of Truth:** [SYSTEM_DESIGN.md](../../04-tech/SYSTEM_DESIGN.md) · [PRD_BY_USER_STAGE.md](../../03-ba/PRD_BY_USER_STAGE.md) (`BR-22`) · [USER_STORIES.md](../../03-ba/USER_STORIES.md) (`US-005`, `US-024`) · [PROTOTYPE_SCREEN_MAP.md](../../02-design/PROTOTYPE_SCREEN_MAP.md) (`SCR-05`, `SCR-26`) · [journey-features.md](../../01-po/journey-features.md) (`F1.2`, `F6.5`)

## Scope
1. **Remove hardcoded coordinates:** Drop `15.8468, 108.1023` from `application.yml`, `AppProperties.java`, and `.env.example`. Store restaurant weather settings in `system_settings` via Flyway migration `V1.32`.
2. **Database & Backend (`settings`, `publicapi`):**
   - Columns `show_weather_widget BOOLEAN NOT NULL DEFAULT FALSE`, `weather_location_name VARCHAR(100)`, `weather_latitude NUMERIC(9, 6)`, `weather_longitude NUMERIC(9, 6)`.
   - Validate coordinate pairing (`lat` and `lon` both set or both null), bounds (`[-90, 90]`, `[-180, 180]`), and require coordinates when `showWeatherWidget = true`.
   - Expose only `showWeatherWidget` in `PublicSettingsResponse` (keep coordinates private per `SEC-13`).
   - Update `PublicWeatherService` to read coordinates/toggle from `SystemSettingsService`, cache per rounded coordinate key, clear cache on `SettingsChangeEvent`, and never serve stale weather from different coordinates.
3. **Settings UI (`SCR-26`):**
   - **Restaurant tab (`RestaurantSettingsTab.jsx`):** Official 34 Vietnam provinces/cities (post-01/07/2025, Resolution 202/2025/QH15 & 60-NQ/TW) preset selector, server-proxied Vietnamese address search (`GET /api/v1/settings/geocode` via Photon + Open-Meteo fallback, `ADMIN`-only, rate-limited `30/1m`), editable location name / latitude / longitude, Browser Geolocation (`maximumAge: 0`, 3-tier accuracy guard: `> 1000m` rejects update and shows yellow warning toast in `km`; `200m < accuracy <= 1000m` applies coordinates with warning toast; `<= 200m` applies coordinates normally with success toast; always preserves existing or empty location name with no distance-based province inference), clear button, and lazy-loaded `maplibre-gl` interactive vector Map Picker (`https://tiles.openfreemap.org/styles/liberty`, dedicated `vendor-maplibre` chunk excluded from PWA precache, click pin, drag pan, zoom +/-, recenter, external Google Maps link, attribution `© OpenStreetMap contributors · OpenFreeMap`). If MapLibre fails to load, displays an error state with a retry button while keeping address search, province selector, coordinate inputs, and the external Google Maps link usable (legacy `RasterFallbackMap` removed).
   - **Customer Menu tab (`CustomerMenuSettingsTab.jsx`):** `showWeatherWidget` toggle with inline warning and jump link to Restaurant tab when enabled without coordinates.
4. **Customer Menu (`SCR-05`):**
   - Gate `GET /api/v1/public/weather` behind `menuData && restaurantSettings.showWeatherWidget === true`.
   - When disabled or unconfigured, render the existing fallback greeting (`Hôm nay · Mời bạn gọi món` / `Today · Ready to order`).
5. **Security Headers:** Update CSP in `frontend/vercel.json` and `frontend/nginx.conf` for MapLibre (`connect-src` + `img-src` `https://tiles.openfreemap.org`, `worker-src 'self' blob:; child-src 'self' blob:`), remove legacy raster hosts (`tile.openstreetmap.de`, `tile.openstreetmap.org`) and Esri, and set `Permissions-Policy` `geolocation=(self)`.

## Clarifications Resolved (Owner: Lê Quốc Huy · `2026-12-27`)
1. **Location UX:** Preset Vietnam provinces/cities + editable latitude/longitude + Browser Geolocation button + interactive Map Picker.
2. **Tab split in `SCR-26`:** Coordinates & Map Picker in **Thông tin quán** (`restaurant`), widget toggle in **Menu khách hàng** (`customerMenu`).
3. **Disabled header behavior:** Do not call weather API; keep fallback greeting (`Hôm nay · Mời bạn gọi món` / `Today · Ready to order`) in `CustomerMenuHeader.jsx`.
4. **Migration defaults (`V1.32`):** `show_weather_widget = FALSE`, coordinates `NULL` (remove hardcoded defaults).
5. **Branch & workflow:** New branch `feat/weather-settings`, SDD Nhánh A (`Spec 019` → implement → verify → Change Proposal).
