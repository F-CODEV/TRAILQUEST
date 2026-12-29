import { palettes, type ColorToken } from './colors';

/** WCAG 2.2 relative luminance of a `#RRGGBB` color. */
function luminance(hex: string): number {
  const channel = (start: number) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrast(foreground: string, background: string): number {
  const [light, dark] = [luminance(foreground), luminance(background)].sort(
    (a, b) => b - a,
  );
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
}

const text: ColorToken[] = ['ink', 'muted', 'accent', 'good', 'weak', 'lost', 'info'];
const pairs: [ColorToken, ColorToken][] = [
  ...text.flatMap((token): [ColorToken, ColorToken][] => [
    [token, 'ground'],
    [token, 'surface'],
  ]),
  ['onPrimary', 'primary'],
  ['onAccent', 'accent'],
];

describe.each(['light', 'dark'] as const)('%s palette', (scheme) => {
  it.each(pairs)('%s is readable on %s', (foreground, background) => {
    const palette = palettes[scheme];

    expect(contrast(palette[foreground], palette[background])).toBeGreaterThanOrEqual(
      4.5,
    );
  });
});
