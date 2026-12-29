// Values from docs/03-diseno/sistema-de-diseno.md. This file has no imports so that
// scripts/brand-assets.mjs can read it with Node.

export type ColorScheme = 'light' | 'dark';

export type ColorToken =
  /** Screen background. */
  | 'ground'
  /** Cards and notices. */
  | 'surface'
  /** Borders and separators. */
  | 'line'
  /** Primary text. */
  | 'ink'
  /** Secondary text. */
  | 'muted'
  /** Primary button. */
  | 'primary'
  | 'onPrimary'
  /** Route, active section and start action. Never decoration. */
  | 'accent'
  | 'onAccent'
  /** Good signal, success. */
  | 'good'
  /** Weak signal, warning. */
  | 'weak'
  /** No signal, error, destructive action. */
  | 'lost'
  /** Synchronization and validation. */
  | 'info';

export type Palette = Readonly<Record<ColorToken, string>>;

export const palettes: Readonly<Record<ColorScheme, Palette>> = {
  light: {
    ground: '#FFFFFF',
    surface: '#EEF3F0',
    line: '#C9D5CF',
    ink: '#10302A',
    muted: '#4C645D',
    primary: '#10302A',
    onPrimary: '#FFFFFF',
    accent: '#C93A14',
    onAccent: '#FFFFFF',
    good: '#1B7A4B',
    weak: '#8A5A00',
    lost: '#B3261E',
    info: '#1F5FA8',
  },
  dark: {
    ground: '#0C1F1A',
    surface: '#17322B',
    line: '#335249',
    ink: '#EDF5F1',
    muted: '#A9BFB7',
    primary: '#EDF5F1',
    onPrimary: '#0C1F1A',
    accent: '#FF8A66',
    onAccent: '#2B0C02',
    good: '#6FD3A0',
    weak: '#F2C063',
    lost: '#FF9E95',
    info: '#93C2F5',
  },
};
