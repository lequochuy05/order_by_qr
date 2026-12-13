import { useEffect } from 'react';
import { create } from 'zustand';

const BASE_ADMIN_PREFERENCES_KEY = 'admin_preferences';
let activeUserScope = null;

const defaultAdminPreferences = {
  notificationSound: true,
  loudSound: false,
  darkMode: false,
  language: 'vi',
};

export const getAdminPreferencesStorageKey = (userId = activeUserScope) =>
  userId != null && String(userId).trim() !== ''
    ? `${BASE_ADMIN_PREFERENCES_KEY}_user_${String(userId).trim()}`
    : BASE_ADMIN_PREFERENCES_KEY;

export const readAdminPreferences = (userId = activeUserScope) => {
  try {
    const raw = globalThis.localStorage?.getItem(getAdminPreferencesStorageKey(userId));
    return {
      ...defaultAdminPreferences,
      ...JSON.parse(raw || '{}'),
    };
  } catch {
    return { ...defaultAdminPreferences };
  }
};

const syncDarkClass = (darkMode) => {
  if (typeof document !== 'undefined') {
    document.documentElement?.classList?.toggle('dark', Boolean(darkMode));
  }
};

const useAdminPreferencesStore = create((set) => ({
  preferences: readAdminPreferences(),
  setPreferences: (updater) => {
    set((state) => {
      const next = typeof updater === 'function' ? updater(state.preferences) : updater;
      try {
        globalThis.localStorage?.setItem(getAdminPreferencesStorageKey(), JSON.stringify(next));
      } catch {
        // Storage not available
      }
      return { preferences: next };
    });
  },
  syncPreferences: (userId = activeUserScope) => {
    const next = readAdminPreferences(userId);
    set({ preferences: next });
    syncDarkClass(next.darkMode);
  },
}));

export const setAdminPreferencesScope = (userId) => {
  activeUserScope = userId != null && String(userId).trim() !== '' ? String(userId).trim() : null;
  useAdminPreferencesStore.getState().syncPreferences(activeUserScope);
};

export const getAdminPreferencesScope = () => activeUserScope;

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === getAdminPreferencesStorageKey()) {
      useAdminPreferencesStore.getState().syncPreferences();
    }
  });
}

export const useAdminPreferences = () => {
  const preferences = useAdminPreferencesStore((state) => state.preferences);
  const setPreferences = useAdminPreferencesStore((state) => state.setPreferences);

  useEffect(() => {
    syncDarkClass(preferences.darkMode);
  }, [preferences.darkMode]);

  return [preferences, setPreferences];
};
