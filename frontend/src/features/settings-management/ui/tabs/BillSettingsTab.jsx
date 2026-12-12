import { Printer, ReceiptText, Wifi } from 'lucide-react';
import { SaveButton } from '@shared/ui';

import { SectionHeader, SettingsGroup, TextField, ToggleRow } from '../components/FormControls.jsx';
import { setSettingsValue } from '@features/settings-management/lib/settingsUtils.js';

const BillSettingsTab = ({
  settings,
  setSettings,
  saving,
  saveDisabled,
  onSave,
  copy,
  errors = {},
  onClearError,
}) => (
  <section className="min-w-0">
    <SectionHeader icon={ReceiptText} title={copy.bill.title} subtitle={copy.bill.subtitle} />

    <div className="grid gap-5">
      <SettingsGroup title={copy.bill.contentTitle}>
        <div className="grid gap-5">
          <TextField
            label={copy.bill.titleLabel}
            description={copy.bill.titleHelp}
            maxLength="100"
            value={settings.billTitle}
            error={errors?.billTitle}
            onChange={(value) => {
              setSettingsValue(setSettings, 'billTitle', value);
              onClearError?.('billTitle');
            }}
          />
          <TextField
            label={copy.bill.footer}
            description={copy.bill.footerHelp}
            maxLength="255"
            value={settings.billFooterMessage}
            error={errors?.billFooterMessage}
            onChange={(value) => {
              setSettingsValue(setSettings, 'billFooterMessage', value);
              onClearError?.('billFooterMessage');
            }}
          />
        </div>
      </SettingsGroup>

      <SettingsGroup title={copy.bill.behaviorTitle}>
        <div className="grid gap-4">
          <label className="grid gap-2 rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)] p-4 transition-all hover:border-[var(--qros-orange)]/60">
            <span className="text-sm font-bold text-[var(--qros-ink)]">
              {copy.bill.paperSize}
            </span>
            <span className="text-xs font-medium text-[var(--qros-muted)]">
              {copy.bill.paperSizeHelp}
            </span>
            <select
              value={settings.billPaperSize}
              onChange={(event) =>
                setSettingsValue(setSettings, 'billPaperSize', event.target.value)
              }
              className="h-11 rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)] px-3 text-sm font-medium text-[var(--qros-ink)] outline-none transition focus:border-[var(--qros-orange)] focus:ring-2 focus:ring-[var(--qros-orange)]/20"
            >
              <option value="58">58 mm</option>
              <option value="80">80 mm</option>
            </select>
          </label>
          <ToggleRow
            icon={Wifi}
            title={copy.bill.showWifi}
            description={copy.bill.showWifiDesc}
            checked={settings.showWifiOnBill}
            onChange={(value) => setSettingsValue(setSettings, 'showWifiOnBill', value)}
          />
          <ToggleRow
            icon={Printer}
            title={copy.bill.autoPrint}
            description={copy.bill.autoPrintDesc}
            checked={settings.autoPrintBill}
            onChange={(value) => setSettingsValue(setSettings, 'autoPrintBill', value)}
          />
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

export default BillSettingsTab;
