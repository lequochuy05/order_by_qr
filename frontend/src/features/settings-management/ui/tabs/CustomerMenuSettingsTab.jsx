import { AlertTriangle, CloudSun, EyeOff, MapPin, Sparkles, UtensilsCrossed } from 'lucide-react';
import { SaveButton } from '@shared/ui';

import { SectionHeader, SettingsGroup, ToggleRow } from '../components/FormControls.jsx';
import { isValidLatitude, isValidLongitude } from '@features/settings-management/lib/vietnamLocations.js';
import { setSettingsValue } from '@features/settings-management/lib/settingsUtils.js';

const CustomerMenuSettingsTab = ({
  settings,
  setSettings,
  saving,
  saveDisabled,
  onSave,
  copy,
  errors,
  onClearError,
  onGoToLocationSettings,
}) => {
  const hasValidCoordinates =
    isValidLatitude(settings.weatherLatitude) && isValidLongitude(settings.weatherLongitude);
  const showMissingCoordinatesWarning = Boolean(settings.showWeatherWidget) && !hasValidCoordinates;

  return (
    <section className="min-w-0">
      <SectionHeader
        icon={UtensilsCrossed}
        title={copy.customerMenu.title}
        subtitle={copy.customerMenu.subtitle}
      />

      <SettingsGroup title={copy.customerMenu.visibilityTitle}>
        <div className="grid gap-4">
          <ToggleRow
            icon={EyeOff}
            title={copy.customerMenu.unavailable}
            description={copy.customerMenu.unavailableDesc}
            checked={settings.showUnavailableItems}
            onChange={(value) => setSettingsValue(setSettings, 'showUnavailableItems', value)}
          />
          <ToggleRow
            icon={Sparkles}
            title={copy.customerMenu.recommendations}
            description={copy.customerMenu.recommendationsDesc}
            checked={settings.showRecommendations}
            onChange={(value) => setSettingsValue(setSettings, 'showRecommendations', value)}
          />
          <ToggleRow
            icon={UtensilsCrossed}
            title={copy.customerMenu.combos}
            description={copy.customerMenu.combosDesc}
            checked={settings.showCombos}
            onChange={(value) => setSettingsValue(setSettings, 'showCombos', value)}
          />
          <ToggleRow
            icon={CloudSun}
            title={copy.customerMenu.weatherWidget}
            description={copy.customerMenu.weatherWidgetDesc}
            checked={settings.showWeatherWidget}
            onChange={(value) => {
              setSettingsValue(setSettings, 'showWeatherWidget', value);
              onClearError?.('weatherCoordinatesRequiredWhenEnabled');
            }}
          />

          {showMissingCoordinatesWarning && (
            <div className="flex flex-col gap-3 rounded-2xl border border-[var(--qros-orange)]/40 bg-[var(--qros-warning-bg)] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <AlertTriangle size={18} className="mt-0.5 shrink-0 text-[var(--qros-orange)]" />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--qros-ink)]">
                    {copy.customerMenu.weatherMissingCoordinatesTitle}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[var(--qros-muted)]">
                    {copy.customerMenu.weatherMissingCoordinatesDesc}
                  </p>
                </div>
              </div>
              {onGoToLocationSettings && (
                <button
                  type="button"
                  onClick={onGoToLocationSettings}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[var(--qros-orange)] bg-[var(--qros-white)] px-4 py-2 text-xs font-bold text-[var(--qros-orange)] transition hover:bg-[var(--qros-orange)] hover:text-white active:scale-95"
                >
                  <MapPin size={14} />
                  {copy.customerMenu.weatherGoToLocation}
                </button>
              )}
            </div>
          )}

          {errors?.weatherCoordinatesRequiredWhenEnabled && (
            <p className="text-xs font-bold text-[var(--qros-danger-ink)]">
              {errors.weatherCoordinatesRequiredWhenEnabled}
            </p>
          )}
        </div>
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

export default CustomerMenuSettingsTab;
