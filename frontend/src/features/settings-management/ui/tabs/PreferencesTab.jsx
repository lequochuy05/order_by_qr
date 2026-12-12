import { Bell, Moon, Sun, Volume2 } from 'lucide-react';

import { SectionHeader, ToggleRow } from '../components/FormControls.jsx';
import { setPreferenceValue } from '@features/settings-management/lib/settingsUtils.js';

const PreferencesTab = ({ preferences, setPreferences, copy }) => (
  <section className="min-w-0">
    <SectionHeader
      icon={Bell}
      title={copy.preferences.title}
      subtitle={copy.preferences.subtitle}
    />
    <div className="grid gap-4">
      <ToggleRow
        icon={Volume2}
        title={copy.preferences.sound}
        description={copy.preferences.soundDesc}
        checked={preferences.notificationSound}
        onChange={(value) => setPreferenceValue(setPreferences, 'notificationSound', value)}
      />
      <ToggleRow
        icon={Bell}
        title={copy.preferences.loudSound}
        description={copy.preferences.loudSoundDesc}
        checked={preferences.loudSound}
        onChange={(value) => setPreferenceValue(setPreferences, 'loudSound', value)}
      />
      <ToggleRow
        icon={preferences.darkMode ? Moon : Sun}
        title={copy.preferences.darkMode}
        description={copy.preferences.darkModeDesc}
        checked={preferences.darkMode}
        onChange={(value) => setPreferenceValue(setPreferences, 'darkMode', value)}
      />
      <label className="grid gap-2 rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)] p-4 transition-all hover:border-[var(--qros-orange)]/60">
        <span className="text-sm font-bold text-[var(--qros-ink)]">
          {copy.preferences.language}
        </span>
        <select
          value={preferences.language}
          onChange={(event) => setPreferenceValue(setPreferences, 'language', event.target.value)}
          className="h-11 rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)] px-3 text-sm font-medium text-[var(--qros-ink)] outline-none transition focus:border-[var(--qros-orange)] focus:ring-2 focus:ring-[var(--qros-orange)]/20"
        >
          <option value="vi">Tiếng Việt</option>
          <option value="en">English</option>
        </select>
      </label>
    </div>
  </section>
);

export default PreferencesTab;
