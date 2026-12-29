import * as SystemUI from 'expo-system-ui';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import { Appearance, useColorScheme } from 'react-native';

import { palettes, type ColorScheme, type Palette } from './colors';
import { resolveScheme, type ThemePreference } from './preference';
import { loadThemePreference, saveThemePreference } from './preference-storage';

export interface Theme {
  readonly scheme: ColorScheme;
  readonly colors: Palette;
  readonly preference: ThemePreference;
  readonly setPreference: (preference: ThemePreference) => void;
}

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({ children }: { readonly children: ReactNode }) {
  const [preference, setStored] = useState(loadThemePreference);
  const scheme = resolveScheme(preference, useColorScheme());

  // Native parts, such as alerts and keyboards, follow the same choice.
  useEffect(() => {
    Appearance.setColorScheme(preference === 'system' ? 'auto' : preference);
  }, [preference]);

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(palettes[scheme].ground);
  }, [scheme]);

  const setPreference = (next: ThemePreference) => {
    setStored(next);
    saveThemePreference(next);
  };

  return (
    <ThemeContext value={{ scheme, colors: palettes[scheme], preference, setPreference }}>
      {children}
    </ThemeContext>
  );
}

export function useTheme(): Theme {
  const theme = use(ThemeContext);
  if (theme === null) throw new Error('useTheme needs a ThemeProvider above it');
  return theme;
}
