import { useCallback, useMemo, useState } from 'react';
import {
  Bell,
  BellRing,
  Building2,
  CreditCard,
  Loader2,
  ReceiptText,
  Settings,
  UtensilsCrossed,
  Wifi,
} from 'lucide-react';

import { useAuth } from '@entities/session';
import { useAdminPreferences } from '@shared/hooks/useAdminPreferences.js';
import { isValidHotlinePhone, isValidVnPhone, normalizeVnPhone } from '@shared/lib';
import { getErrorDetails } from '@shared/lib/errorMessages.js';
import { showErrorToast, showSuccessToast } from '@shared/lib/toast.js';
import { useUpdateSettingsMutation, useUploadLogoMutation } from '@entities/settings';
import { useSettingsQuery } from '@entities/settings';
import SettingsLayout from './components/SettingsLayout.jsx';
import BillSettingsTab from './tabs/BillSettingsTab.jsx';
import CustomerMenuSettingsTab from './tabs/CustomerMenuSettingsTab.jsx';
import NotificationSettingsTab from './tabs/NotificationSettingsTab.jsx';
import PaymentSettingsTab from './tabs/PaymentSettingsTab.jsx';
import RestaurantSettingsTab from './tabs/RestaurantSettingsTab.jsx';
import WifiSettingsTab from './tabs/WifiSettingsTab.jsx';
import OperationSettingsTab from './tabs/OperationSettingsTab.jsx';
import PreferencesTab from './tabs/PreferencesTab.jsx';
import {
  defaultSettings,
  resolveFirstSettingsErrorTab,
  settingsCopy,
} from '../lib/settingsConstants.js';
import {
  escapeWifi,
  hasSettingsChanges,
  normalizeSettings,
  toSettingsPayload,
} from '../lib/settingsUtils.js';
import {
  isValidLatitude,
  isValidLongitude,
  parseCoordinate,
} from '../lib/vietnamLocations.js';

const SettingsPage = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [preferences, setPreferences] = useAdminPreferences();
  const [activeTab, setActiveTab] = useState(isAdmin ? 'restaurant' : 'preferences');
  const [settingsErrors, setSettingsErrors] = useState({});
  const copy = settingsCopy[preferences.language] || settingsCopy.vi;

  const { data: serverSettings, isLoading: loading } = useSettingsQuery({
    enabled: isAdmin,
  });

  const normalizedServerSettings = useMemo(
    () => normalizeSettings(serverSettings || defaultSettings),
    [serverSettings],
  );
  const [settingsDraft, setSettingsDraft] = useState(null);
  const settings = settingsDraft ?? normalizedServerSettings;
  const hasChanges = useMemo(
    () => hasSettingsChanges(settings, normalizedServerSettings),
    [settings, normalizedServerSettings],
  );
  const setSettings = useCallback(
    (updater) => {
      setSettingsDraft((prev) => {
        const current = prev ?? normalizedServerSettings;
        return typeof updater === 'function' ? updater(current) : updater;
      });
    },
    [normalizedServerSettings],
  );

  const tabs = useMemo(() => {
    const personalTab = { id: 'preferences', label: copy.tabs.preferences, icon: Bell };
    if (!isAdmin) return [personalTab];

    return [
      { id: 'restaurant', label: copy.tabs.restaurant, icon: Building2 },
      { id: 'payment', label: copy.tabs.payment, icon: CreditCard },
      { id: 'customerMenu', label: copy.tabs.customerMenu, icon: UtensilsCrossed },
      { id: 'operation', label: copy.tabs.operation, icon: Settings },
      { id: 'bill', label: copy.tabs.bill, icon: ReceiptText },
      { id: 'notifications', label: copy.tabs.notifications, icon: BellRing },
      { id: 'wifi', label: copy.tabs.wifi, icon: Wifi },
      personalTab,
    ];
  }, [copy, isAdmin]);
  const activeTabId = tabs.some((tab) => tab.id === activeTab) ? activeTab : tabs[0].id;

  const clearSettingsError = useCallback((field) => {
    setSettingsErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current, [field]: null };
      if (field === 'openingTime' || field === 'closingTime') {
        next.validTimeRange = null;
      }
      if (field === 'weatherLatitude' || field === 'weatherLongitude') {
        next.validWeatherCoordinates = null;
        next.weatherCoordinatesRequiredWhenEnabled = null;
      }
      if (field === 'showWeatherWidget') {
        next.weatherCoordinatesRequiredWhenEnabled = null;
      }
      return next;
    });
  }, []);

  const updateMutation = useUpdateSettingsMutation({
    onSuccess: (updated) => {
      setSettingsDraft(normalizeSettings(updated));
      setSettingsErrors({});
      showSuccessToast(copy.success.saved);
    },
    onError: (err) => {
      const details = getErrorDetails(err);
      const errorKeys = Object.keys(details).filter((key) => Boolean(details[key]));
      if (errorKeys.length > 0) {
        setSettingsErrors(details);
        const firstTab = resolveFirstSettingsErrorTab(details);
        if (firstTab) {
          setActiveTab(firstTab);
        }
      }
      showErrorToast(err);
    },
  });

  const uploadLogoMutation = useUploadLogoMutation({
    onSuccess: (updated) => {
      setSettingsDraft((current) => ({
        ...(current ?? normalizedServerSettings),
        logoUrl: updated.logoUrl || '',
        version: updated.version,
      }));
      showSuccessToast(copy.success.logoUploaded);
    },
    onError: showErrorToast,
  });

  const wifiQrValue = useMemo(() => {
    if (!settings.wifiName) return '';
    return `WIFI:T:WPA;S:${escapeWifi(settings.wifiName)};P:${escapeWifi(settings.wifiPassword || '')};;`;
  }, [settings.wifiPassword, settings.wifiName]);

  const handleSaveSettings = () => {
    if (!settings.restaurantName.trim()) {
      setSettingsErrors({ restaurantName: copy.errors.restaurantNameRequired });
      setActiveTab('restaurant');
      return;
    }
    const rawPhone = String(settings.restaurantPhone || '').trim();
    if (rawPhone && !isValidHotlinePhone(rawPhone)) {
      setSettingsErrors({ restaurantPhone: copy.errors.restaurantPhoneInvalid });
      setActiveTab('restaurant');
      return;
    }
    if (!settings.cashPaymentEnabled && !settings.onlinePaymentEnabled) {
      showErrorToast(copy.errors.paymentMethodRequired);
      setActiveTab('payment');
      return;
    }

    const rawLat = String(settings.weatherLatitude ?? '').trim();
    const rawLon = String(settings.weatherLongitude ?? '').trim();
    const parsedLat = parseCoordinate(rawLat);
    const parsedLon = parseCoordinate(rawLon);
    const weatherErrors = {};

    if (rawLat && !isValidLatitude(rawLat)) {
      weatherErrors.weatherLatitude = copy.errors.weatherLatitudeInvalid;
    }
    if (rawLon && !isValidLongitude(rawLon)) {
      weatherErrors.weatherLongitude = copy.errors.weatherLongitudeInvalid;
    }
    if ((rawLat === '') !== (rawLon === '')) {
      weatherErrors.validWeatherCoordinates = copy.errors.weatherCoordinatesPairRequired;
    }
    if (Object.keys(weatherErrors).length > 0) {
      setSettingsErrors(weatherErrors);
      setActiveTab('restaurant');
      return;
    }
    if (settings.showWeatherWidget && (parsedLat === null || parsedLon === null)) {
      setSettingsErrors({
        weatherCoordinatesRequiredWhenEnabled: copy.errors.weatherCoordinatesRequiredWhenEnabled,
      });
      setActiveTab('customerMenu');
      return;
    }

    const normalizedSettings =
      rawPhone && isValidVnPhone(rawPhone)
        ? { ...settings, restaurantPhone: normalizeVnPhone(rawPhone) }
        : settings;

    updateMutation.mutate(toSettingsPayload(normalizedSettings));
  };

  const saving = updateMutation.isPending;

  if (loading) {
    return (
      <div className="qros-admin-tray flex min-h-[420px] items-center justify-center text-[var(--qros-orange)]">
        <Loader2 className="animate-spin" size={36} />
      </div>
    );
  }

  return (
    <SettingsLayout
      title={copy.page.title}
      subtitle={copy.page.subtitle}
      tabs={tabs}
      activeTabId={activeTabId}
      onTabChange={setActiveTab}
    >
      {activeTabId === 'restaurant' && (
        <RestaurantSettingsTab
          settings={settings}
          setSettings={setSettings}
          saving={saving}
          saveDisabled={!hasChanges}
          onSave={handleSaveSettings}
          copy={copy}
          errors={settingsErrors}
          onClearError={clearSettingsError}
          onUploadLogo={(file) => uploadLogoMutation.mutate(file)}
          uploadingLogo={uploadLogoMutation.isPending}
          language={preferences.language}
        />
      )}

      {activeTabId === 'payment' && (
        <PaymentSettingsTab
          settings={settings}
          setSettings={setSettings}
          saving={saving}
          saveDisabled={!hasChanges}
          onSave={handleSaveSettings}
          copy={copy}
          errors={settingsErrors}
          onClearError={clearSettingsError}
        />
      )}

      {activeTabId === 'customerMenu' && (
        <CustomerMenuSettingsTab
          settings={settings}
          setSettings={setSettings}
          saving={saving}
          saveDisabled={!hasChanges}
          onSave={handleSaveSettings}
          copy={copy}
          errors={settingsErrors}
          onClearError={clearSettingsError}
          onGoToLocationSettings={() => setActiveTab('restaurant')}
        />
      )}

      {activeTabId === 'wifi' && (
        <WifiSettingsTab
          settings={settings}
          setSettings={setSettings}
          saving={saving}
          saveDisabled={!hasChanges}
          onSave={handleSaveSettings}
          wifiQrValue={wifiQrValue}
          copy={copy}
          errors={settingsErrors}
          onClearError={clearSettingsError}
        />
      )}

      {activeTabId === 'operation' && (
        <OperationSettingsTab
          settings={settings}
          setSettings={setSettings}
          saving={saving}
          saveDisabled={!hasChanges}
          onSave={handleSaveSettings}
          copy={copy}
          errors={settingsErrors}
          onClearError={clearSettingsError}
        />
      )}

      {activeTabId === 'bill' && (
        <BillSettingsTab
          settings={settings}
          setSettings={setSettings}
          saving={saving}
          saveDisabled={!hasChanges}
          onSave={handleSaveSettings}
          copy={copy}
          errors={settingsErrors}
          onClearError={clearSettingsError}
        />
      )}

      {activeTabId === 'notifications' && (
        <NotificationSettingsTab
          settings={settings}
          setSettings={setSettings}
          saving={saving}
          saveDisabled={!hasChanges}
          onSave={handleSaveSettings}
          copy={copy}
        />
      )}

      {activeTabId === 'preferences' && (
        <PreferencesTab preferences={preferences} setPreferences={setPreferences} copy={copy} />
      )}
    </SettingsLayout>
  );
};

export default SettingsPage;
