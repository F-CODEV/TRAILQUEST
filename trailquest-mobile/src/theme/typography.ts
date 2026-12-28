import type { TextStyle } from 'react-native';

/** Family names of the fonts that the `expo-font` plugin embeds (see app.json). */
export const fontFamily = { sans: 'Barlow', condensed: 'Barlow Condensed' } as const;

export type TextVariant =
  'metricHero' | 'metric' | 'title' | 'heading' | 'body' | 'label' | 'button';

const style = (
  family: keyof typeof fontFamily,
  fontWeight: '400' | '500' | '600' | '700',
  fontSize: number,
): TextStyle => ({
  fontFamily: fontFamily[family],
  fontWeight,
  fontSize,
  // Figures must not move when they change.
  fontVariant: ['tabular-nums'],
});

// Sizes grow with the system preference: React Native scales `fontSize` by default.
export const textStyles: Readonly<Record<TextVariant, TextStyle>> = {
  metricHero: style('condensed', '700', 116),
  metric: style('condensed', '600', 34),
  title: style('sans', '700', 31),
  heading: style('sans', '700', 22),
  body: style('sans', '400', 16),
  label: style('sans', '500', 14),
  button: style('sans', '600', 18),
};

/** `metricHero` shrinks down to this size to fit the available width. */
export const metricHeroMinimumSize = 100;
