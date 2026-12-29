import { render } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { Dimensions } from 'react-native';

import { ThemeProvider } from '@/theme/theme-provider';

/** Every component paints with the theme, so tests render inside its provider. */
export const renderWithTheme = (ui: ReactElement) =>
  render(ui, { wrapper: ThemeProvider });

/** The text size chosen in the settings of the device: 2 is text at 200%. */
export const setTextScale = (fontScale: number) => {
  const size = { width: 360, height: 800, scale: 3, fontScale };
  Dimensions.set({ window: size, screen: size });
};
