import { useState } from 'react';
import {
  Building2,
  Image as ImageIcon,
  Loader2,
  LocateFixed,
  MapPin,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { settingsService } from '@entities/settings';
import { SaveButton } from '@shared/ui';
import { showErrorToast, showSuccessToast, showWarningToast } from '@shared/lib/toast.js';

import { SectionHeader, SettingsGroup, TextField } from '../components/FormControls.jsx';
import LocationMapPicker from '../components/LocationMapPicker.jsx';
import {
  VIETNAM_LOCATIONS,
  findMatchingVietnamLocation,
  formatCoordinate,
  isValidLatitude,
  isValidLongitude,
} from '@features/settings-management/lib/vietnamLocations.js';
import {
  applyCoordinatesToSettings,
  evaluateGeolocationAccuracy,
  setSettingsValue,
} from '@features/settings-management/lib/settingsUtils.js';

const RestaurantSettingsTab = ({
  settings,
  setSettings,
  saving,
  saveDisabled,
  onSave,
  copy,
  errors,
  onClearError,
  onUploadLogo,
  uploadingLogo,
  language = 'vi',
}) => {
  const [locating, setLocating] = useState(false);
  const [addressQuery, setAddressQuery] = useState('');
  const [searchingAddress, setSearchingAddress] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [hasSearchedAddress, setHasSearchedAddress] = useState(false);

  const matchedLocation = findMatchingVietnamLocation(
    settings.weatherLatitude,
    settings.weatherLongitude,
  );
  const hasCoordinates =
    String(settings.weatherLatitude ?? '').trim() !== '' ||
    String(settings.weatherLongitude ?? '').trim() !== '';

  const clearCoordinateErrors = () => {
    onClearError?.('weatherLatitude');
    onClearError?.('weatherLongitude');
    onClearError?.('validWeatherCoordinates');
    onClearError?.('weatherCoordinatesRequiredWhenEnabled');
  };

  const applyCoordinates = ({ lat, lon, locationName }) => {
    setSettings((prev) => applyCoordinatesToSettings(prev, { lat, lon, locationName }));
    clearCoordinateErrors();
  };

  const handlePresetChange = (event) => {
    const code = event.target.value;
    if (!code) return;
    const found = VIETNAM_LOCATIONS.find((item) => item.code === code);
    if (!found) return;
    setSettings((prev) => ({
      ...prev,
      weatherLocationName: language === 'en' ? found.nameEn : found.nameVi,
      weatherLatitude: formatCoordinate(found.lat, 6),
      weatherLongitude: formatCoordinate(found.lon, 6),
    }));
    clearCoordinateErrors();
  };

  const handleUseCurrentLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      showErrorToast(copy.errors.geolocationUnsupported);
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        const { latitude, longitude, accuracy } = position.coords;
        if (!isValidLatitude(latitude) || !isValidLongitude(longitude)) {
          showErrorToast(copy.errors.geolocationFailed);
          return;
        }
        const verdict = evaluateGeolocationAccuracy(accuracy);
        if (!verdict.shouldApply) {
          showWarningToast(
            copy.restaurant.geolocationRejectedTooInaccurate.replace(
              '{km}',
              String(verdict.accuracyKm),
            ),
          );
          return;
        }
        applyCoordinates({ lat: latitude, lon: longitude });
        if (verdict.level === 'approximate') {
          showWarningToast(
            copy.restaurant.geolocationSuccessApprox.replace(
              '{accuracy}',
              String(verdict.accuracyMeters),
            ),
          );
        } else if (verdict.accuracyMeters !== null) {
          showSuccessToast(
            copy.restaurant.geolocationSuccessPrecise.replace(
              '{accuracy}',
              String(verdict.accuracyMeters),
            ),
          );
        }
      },
      (geoError) => {
        setLocating(false);
        if (geoError?.code === 1) {
          showErrorToast(copy.errors.geolocationDenied);
        } else {
          showErrorToast(copy.errors.geolocationFailed);
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  };

  const handleAddressSearch = async (overrideQuery) => {
    const query = String(overrideQuery ?? addressQuery).trim();
    if (query.length < 2) {
      showErrorToast(copy.errors.addressSearchTooShort);
      return;
    }
    setSearchingAddress(true);
    setHasSearchedAddress(false);
    try {
      const results = await settingsService.geocodeAddress(query);
      setSearchResults(Array.isArray(results) ? results : []);
      setHasSearchedAddress(true);
    } catch {
      setSearchResults([]);
      setHasSearchedAddress(false);
      showErrorToast(copy.errors.addressSearchFailed);
    } finally {
      setSearchingAddress(false);
    }
  };

  const handleSelectSearchResult = (item) => {
    applyCoordinates({
      lat: item.latitude,
      lon: item.longitude,
      locationName: item.locationName || undefined,
    });
    setSearchResults([]);
    setHasSearchedAddress(false);
  };

  const handleUseRestaurantAddress = () => {
    const addr = String(settings.restaurantAddress || '').trim();
    if (!addr) return;
    setAddressQuery(addr);
    handleAddressSearch(addr);
  };

  const handleClearCoordinates = () => {
    setSettings((prev) => ({
      ...prev,
      weatherLocationName: '',
      weatherLatitude: '',
      weatherLongitude: '',
    }));
    clearCoordinateErrors();
  };

  return (
    <section className="min-w-0">
    <SectionHeader
      icon={Building2}
      title={copy.restaurant.title}
      subtitle={copy.restaurant.subtitle}
    />

    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="grid gap-5">
        <SettingsGroup title={copy.restaurant.identityTitle}>
          <div className="grid gap-5 md:grid-cols-2">
            <TextField
              label={copy.restaurant.name}
              // description={copy.restaurant.nameHelp}
              value={settings.restaurantName}
              error={errors.restaurantName}
              onChange={(value) => {
                setSettingsValue(setSettings, 'restaurantName', value);
                onClearError('restaurantName');
              }}
            />
            <TextField
              label={copy.restaurant.hotline}
              // description={copy.restaurant.hotlineHelp}
              value={settings.restaurantPhone}
              error={errors?.restaurantPhone}
              onChange={(value) => {
                setSettingsValue(setSettings, 'restaurantPhone', value);
                onClearError?.('restaurantPhone');
              }}
            />
            <TextField
              label={copy.restaurant.email}
              // description={copy.restaurant.emailHelp}
              type="email"
              value={settings.restaurantEmail}
              error={errors?.restaurantEmail}
              onChange={(value) => {
                setSettingsValue(setSettings, 'restaurantEmail', value);
                onClearError?.('restaurantEmail');
              }}
            />
            <TextField
              label={copy.restaurant.address}
              // description={copy.restaurant.addressHelp}
              value={settings.restaurantAddress}
              error={errors?.restaurantAddress}
              onChange={(value) => {
                setSettingsValue(setSettings, 'restaurantAddress', value);
                onClearError?.('restaurantAddress');
              }}
            />
          </div>
        </SettingsGroup>

        <SettingsGroup title={copy.restaurant.displayTitle}>
          <div className="grid gap-5 md:grid-cols-3">
            <TextField
              label={copy.restaurant.currency}
              // description={copy.restaurant.currencyHelp}
              maxLength="10"
              value={settings.currency}
              error={errors?.currency}
              onChange={(value) => {
                setSettingsValue(setSettings, 'currency', value);
                onClearError?.('currency');
              }}
            />
            <TextField
              label={copy.restaurant.taxPercent}
              // description={copy.restaurant.taxPercentHelp}
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={settings.taxPercent}
              error={errors?.taxPercent}
              onChange={(value) => {
                setSettingsValue(setSettings, 'taxPercent', value);
                onClearError?.('taxPercent');
              }}
            />
            <TextField
              label={copy.restaurant.serviceChargePercent}
              // description={copy.restaurant.serviceChargePercentHelp}
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={settings.serviceChargePercent}
              error={errors?.serviceChargePercent}
              onChange={(value) => {
                setSettingsValue(setSettings, 'serviceChargePercent', value);
                onClearError?.('serviceChargePercent');
              }}
            />
          </div>
        </SettingsGroup>
      </div>

      <SettingsGroup title={copy.restaurant.logoTitle}>
        <div className="overflow-hidden rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)]">
          {settings.logoUrl ? (
            <img
              src={settings.logoUrl}
              alt="Restaurant logo"
              className="h-44 w-full object-contain p-4"
            />
          ) : (
            <div className="flex h-44 flex-col items-center justify-center text-[var(--qros-muted)]">
              <ImageIcon size={42} />
              <p className="mt-3 text-sm font-semibold">{copy.restaurant.logoEmpty}</p>
            </div>
          )}
        </div>

        <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-full border border-dashed border-[var(--qros-orange)]/60 bg-[var(--qros-white)] px-4 py-3 text-sm font-bold text-[var(--qros-orange)] transition-all hover:bg-[var(--qros-orange)] hover:text-white active:scale-95">
          {uploadingLogo ? <Loader2 className="animate-spin" size={17} /> : <Upload size={17} />}
          {uploadingLogo ? copy.actions.uploading : copy.actions.uploadLogo}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={uploadingLogo}
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) onUploadLogo(file);
              event.target.value = '';
            }}
          />
        </label>
      </SettingsGroup>
    </div>

    <SettingsGroup
      title={copy.restaurant.locationTitle}
      description={copy.restaurant.locationSubtitle}
      className="mt-5"
    >
      <div className="mb-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="weather-address-search"
            className="flex items-center gap-1.5 text-sm font-bold text-[var(--qros-ink)]"
          >
            <Search size={15} className="shrink-0 text-[var(--qros-orange)]" />
            {copy.restaurant.addressSearchLabel}
          </label>
          {settings.restaurantAddress?.trim() && (
            <button
              type="button"
              onClick={handleUseRestaurantAddress}
              className="cursor-pointer text-xs font-bold text-[var(--qros-forest-ink)] underline-offset-2 transition hover:text-[var(--qros-orange)] hover:underline"
            >
              {copy.restaurant.useRestaurantAddress}
            </button>
          )}
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <input
            id="weather-address-search"
            type="text"
            value={addressQuery}
            placeholder={copy.restaurant.addressSearchPlaceholder}
            maxLength={200}
            onChange={(event) => setAddressQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                handleAddressSearch();
              }
            }}
            className="h-11 min-w-0 flex-1 rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 text-sm font-medium text-[var(--qros-ink)] placeholder:text-[var(--qros-muted)] transition focus:border-[var(--qros-forest)] focus:outline-none focus:ring-2 focus:ring-[var(--qros-lime)]/45"
          />
          <button
            type="button"
            onClick={() => handleAddressSearch()}
            disabled={searchingAddress}
            className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--qros-orange)]/40 bg-[var(--qros-white)] px-4 text-sm font-bold text-[var(--qros-orange)] transition hover:bg-[var(--qros-orange)] hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {searchingAddress ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
            {searchingAddress ? copy.restaurant.addressSearching : copy.restaurant.addressSearchButton}
          </button>
        </div>

        {searchResults.length > 0 && (
          <ul
            role="listbox"
            aria-label={copy.restaurant.addressSearchResultsLabel}
            className="divide-y divide-[var(--qros-line)] overflow-hidden rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)] shadow-sm"
          >
            {searchResults.map((item, idx) => (
              <li key={`${item.latitude}-${item.longitude}-${idx}`}>
                <button
                  type="button"
                  onClick={() => handleSelectSearchResult(item)}
                  className="flex w-full cursor-pointer items-start justify-between gap-3 px-4 py-3 text-left transition hover:bg-[var(--qros-cream)]/60"
                >
                  <span className="min-w-0 text-sm font-semibold text-[var(--qros-ink)]">
                    {item.displayName}
                  </span>
                  <span className="shrink-0 text-xs font-medium text-[var(--qros-muted)]">
                    {formatCoordinate(item.latitude, 4)}, {formatCoordinate(item.longitude, 4)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {hasSearchedAddress && searchResults.length === 0 && (
          <p className="text-xs font-medium text-[var(--qros-muted)]">
            {copy.restaurant.addressSearchEmpty}
          </p>
        )}
      </div>

      <div className="mb-4 space-y-2">
        <label
          htmlFor="weather-location-preset"
          className="flex items-center gap-1.5 text-sm font-bold text-[var(--qros-ink)]"
        >
          <MapPin size={15} className="shrink-0 text-[var(--qros-orange)]" />
          {copy.restaurant.locationPreset}
        </label>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <select
            id="weather-location-preset"
            value={matchedLocation?.code || ''}
            onChange={handlePresetChange}
            className="h-11 min-w-0 flex-1 rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 text-sm font-semibold text-[var(--qros-ink)] transition focus:border-[var(--qros-forest)] focus:outline-none focus:ring-2 focus:ring-[var(--qros-lime)]/45"
          >
            <option value="">{copy.restaurant.locationPresetCustom}</option>
            {VIETNAM_LOCATIONS.map((location) => (
              <option key={location.code} value={location.code}>
                {language === 'en' ? location.nameEn : location.nameVi}
              </option>
            ))}
          </select>

          <div className="flex shrink-0 flex-wrap gap-2">
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              disabled={locating}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--qros-forest)]/30 bg-[var(--qros-white)] px-4 text-sm font-bold text-[var(--qros-forest-ink)] transition hover:bg-[var(--qros-forest)] hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {locating ? <Loader2 size={16} className="animate-spin" /> : <LocateFixed size={16} />}
              {locating ? copy.restaurant.locating : copy.restaurant.useCurrentLocation}
            </button>

            {hasCoordinates && (
              <button
                type="button"
                onClick={handleClearCoordinates}
                className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-4 text-sm font-bold text-[var(--qros-muted)] transition hover:border-[var(--qros-orange)] hover:text-[var(--qros-orange)] active:scale-95"
              >
                <Trash2 size={15} />
                {copy.restaurant.clearCoordinates}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mb-4 grid gap-4 md:grid-cols-3">
        <TextField
          label={copy.restaurant.locationName}
          placeholder={copy.restaurant.locationNamePlaceholder}
          maxLength="100"
          value={settings.weatherLocationName}
          error={errors?.weatherLocationName}
          onChange={(value) => {
            setSettingsValue(setSettings, 'weatherLocationName', value);
            onClearError?.('weatherLocationName');
          }}
        />
        <TextField
          label={copy.restaurant.latitude}
          type="number"
          min="-90"
          max="90"
          step="0.0001"
          placeholder="16.0544"
          value={settings.weatherLatitude}
          error={errors?.weatherLatitude}
          onChange={(value) => {
            setSettingsValue(setSettings, 'weatherLatitude', value);
            clearCoordinateErrors();
          }}
        />
        <TextField
          label={copy.restaurant.longitude}
          type="number"
          min="-180"
          max="180"
          step="0.0001"
          placeholder="108.2022"
          value={settings.weatherLongitude}
          error={errors?.weatherLongitude}
          onChange={(value) => {
            setSettingsValue(setSettings, 'weatherLongitude', value);
            clearCoordinateErrors();
          }}
        />
      </div>

      {errors?.validWeatherCoordinates && (
        <p className="mb-4 text-xs font-bold text-[var(--qros-danger-ink)]">
          {errors.validWeatherCoordinates}
        </p>
      )}

      <LocationMapPicker
        latitude={settings.weatherLatitude}
        longitude={settings.weatherLongitude}
        onSelectCoordinates={({ lat, lon }) => applyCoordinates({ lat, lon })}
        copy={copy.restaurant}
      />
    </SettingsGroup>

    <SaveButton
      saving={saving}
      disabled={saveDisabled}
      onClick={onSave}
      label={copy.actions.save}
      className="mt-6"
    />
  </section>
  );
};

export default RestaurantSettingsTab;
