import { resolveLocale } from './locale';
import { messages } from './messages';

const spanish = {
  languageCode: 'es',
  languageTag: 'es-CO',
  measurementSystem: 'metric',
} as const;
const french = {
  languageCode: 'fr',
  languageTag: 'fr-FR',
  measurementSystem: 'metric',
} as const;
const american = {
  languageCode: 'en',
  languageTag: 'en-US',
  measurementSystem: 'us',
} as const;

describe('resolveLocale', () => {
  it('uses the language, region and units of the device', () => {
    expect(resolveLocale([spanish])).toEqual({
      language: 'es',
      locale: 'es-CO',
      units: 'metric',
    });
    expect(resolveLocale([american])).toEqual({
      language: 'en',
      locale: 'en-US',
      units: 'imperial',
    });
  });

  it('takes the first preferred language that the app speaks', () => {
    expect(resolveLocale([french, spanish])).toMatchObject({
      language: 'es',
      locale: 'es-CO',
    });
  });

  it('falls back to English and keeps the units of the device', () => {
    expect(resolveLocale([french])).toEqual({
      language: 'en',
      locale: 'en',
      units: 'metric',
    });
    expect(resolveLocale([])).toEqual({ language: 'en', locale: 'en', units: 'metric' });
  });
});

describe('messages', () => {
  const keys = (value: object, prefix = ''): string[] =>
    Object.entries(value).flatMap(([key, child]: [string, unknown]) =>
      typeof child === 'object' && child !== null
        ? keys(child, `${prefix}${key}.`)
        : [`${prefix}${key}`],
    );

  it('has the same keys in both languages', () => {
    expect(keys(messages.en)).toEqual(keys(messages.es));
  });
});
