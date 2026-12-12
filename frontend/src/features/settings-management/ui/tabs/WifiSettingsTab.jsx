import { QrCode, Wifi } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { SaveButton } from '@shared/ui';

import { SectionHeader, SettingsGroup, TextField } from '../components/FormControls.jsx';
import { setSettingsValue } from '@features/settings-management/lib/settingsUtils.js';

const WifiSettingsTab = ({
  settings,
  setSettings,
  saving,
  saveDisabled,
  onSave,
  wifiQrValue,
  copy,
  errors = {},
  onClearError,
}) => (
  <section className="min-w-0">
    <SectionHeader icon={Wifi} title={copy.wifi.title} subtitle={copy.wifi.subtitle} />
    <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
      <SettingsGroup title={copy.wifi.detailsTitle}>
        <div className="grid gap-5">
          <TextField
            label={copy.wifi.ssid}
            description={copy.wifi.ssidHelp}
            value={settings.wifiName}
            error={errors?.wifiName}
            onChange={(value) => {
              setSettingsValue(setSettings, 'wifiName', value);
              onClearError?.('wifiName');
            }}
          />
          <TextField
            label={copy.wifi.password}
            description={copy.wifi.passwordHelp}
            value={settings.wifiPassword}
            error={errors?.wifiPassword}
            onChange={(value) => {
              setSettingsValue(setSettings, 'wifiPassword', value);
              onClearError?.('wifiPassword');
            }}
          />
        </div>
      </SettingsGroup>

      <SettingsGroup title={copy.wifi.previewTitle}>
        <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--qros-line)] bg-[var(--qros-white)] p-5 shadow-inner transition-colors">
          {wifiQrValue ? (
            <>
              <QRCodeCanvas value={wifiQrValue} size={190} includeMargin />
              <p className="mt-3 text-center text-xs font-semibold text-[var(--qros-muted)]">
                {copy.wifi.qrLabel}
              </p>
            </>
          ) : (
            <div className="flex h-48 flex-col items-center justify-center text-[var(--qros-muted)]">
              <QrCode size={44} />
              <p className="mt-3 text-sm font-semibold">{copy.wifi.empty}</p>
            </div>
          )}
        </div>
      </SettingsGroup>
    </div>
    <SaveButton
      saving={saving}
      disabled={saveDisabled}
      onClick={onSave}
      label={copy.actions.save}
      className="mt-6"
    />
  </section>
);

export default WifiSettingsTab;
