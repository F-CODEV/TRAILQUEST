import Storage from 'expo-sqlite/kv-store';

import { parseThemePreference, type ThemePreference } from './preference';

const KEY = 'theme-preference';

/** Synchronous, so that the first frame already has the chosen theme. */
export function loadThemePreference(): ThemePreference {
  try {
    return parseThemePreference(Storage.getItemSync(KEY));
  } catch {
    return 'system';
  }
}

export function saveThemePreference(preference: ThemePreference): void {
  try {
    Storage.setItemSync(KEY, preference);
  } catch {
    // The choice still applies until the app closes. It is not worth a crash.
  }
}
