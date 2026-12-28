import { z } from 'zod';

import appJson from '../app.json';

import { palettes } from '@/theme/colors';
import { textStyles } from '@/theme/typography';

const splashSchema = z.tuple([
  z.literal('expo-splash-screen'),
  z.object({
    backgroundColor: z.string(),
    dark: z.object({ backgroundColor: z.string() }),
  }),
]);

const fontSchema = z.tuple([
  z.literal('expo-font'),
  z.object({
    android: z.object({
      fonts: z.array(
        z.object({
          fontFamily: z.string(),
          fontDefinitions: z.array(z.object({ path: z.string(), weight: z.number() })),
        }),
      ),
    }),
    ios: z.object({ fonts: z.array(z.string()) }),
  }),
]);

const plugin = <T>(name: string, schema: z.ZodType<T>): T =>
  schema.parse(
    appJson.expo.plugins.find((entry) => Array.isArray(entry) && entry[0] === name),
  );

// app.json cannot import the tokens, so these tests keep both in step.
describe('app.json', () => {
  it('paints the splash screen with the background of each theme', () => {
    const [, splash] = plugin('expo-splash-screen', splashSchema);

    expect(splash.backgroundColor).toBe(palettes.light.ground);
    expect(splash.dark.backgroundColor).toBe(palettes.dark.ground);
  });

  it('embeds every font that the text styles use, on both platforms', () => {
    const [, { android, ios }] = plugin('expo-font', fontSchema);
    const embedded = android.fonts.flatMap(({ fontFamily, fontDefinitions }) =>
      fontDefinitions.map(({ weight }) => `${fontFamily} ${weight}`),
    );
    const used = Object.values(textStyles).map(
      ({ fontFamily, fontWeight }) => `${fontFamily} ${fontWeight}`,
    );

    expect(new Set(embedded)).toEqual(new Set(used));
    expect(ios.fonts).toEqual(
      android.fonts.flatMap(({ fontDefinitions }) =>
        fontDefinitions.map(({ path }) => path),
      ),
    );
  });
});
