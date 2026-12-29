import { z } from 'zod';

import type { ColorScheme } from './colors';

export const themePreferenceSchema = z.enum(['system', 'light', 'dark']);

export type ThemePreference = z.infer<typeof themePreferenceSchema>;

/** Anything unknown in storage means that nothing was chosen. */
export function parseThemePreference(stored: unknown): ThemePreference {
  return themePreferenceSchema.catch('system').parse(stored);
}

export function resolveScheme(
  preference: ThemePreference,
  systemScheme: string | null | undefined,
): ColorScheme {
  if (preference !== 'system') return preference;
  return systemScheme === 'dark' ? 'dark' : 'light';
}
