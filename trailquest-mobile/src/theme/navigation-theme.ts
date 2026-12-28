import { DarkTheme, DefaultTheme } from 'expo-router';

import { palettes, type ColorScheme } from './colors';

/** The same tokens for what the navigator draws: backgrounds, headers and tabs. */
export function navigationTheme(scheme: ColorScheme): typeof DefaultTheme {
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const colors = palettes[scheme];

  return {
    ...base,
    colors: {
      primary: colors.accent,
      background: colors.ground,
      card: colors.surface,
      text: colors.ink,
      border: colors.line,
      notification: colors.accent,
    },
  };
}
