import { unitSystemFor, type UnitSystem } from '@/core/format/format';

import type { Language } from './messages';

/** The part of an `expo-localization` locale that the app reads. */
export interface DeviceLocale {
  readonly languageCode: string | null;
  readonly languageTag: string;
  readonly measurementSystem: 'metric' | 'us' | 'uk' | null;
}

export interface AppLocale {
  readonly language: Language;
  /** Tag used to format numbers and dates. */
  readonly locale: string;
  readonly units: UnitSystem;
}

const isSupported = (code: string | null): code is Language =>
  code === 'es' || code === 'en';

/** Takes the device's locales in the order of preference of the user. */
export function resolveLocale(deviceLocales: readonly DeviceLocale[]): AppLocale {
  const units = unitSystemFor(deviceLocales[0]?.measurementSystem);

  for (const { languageCode, languageTag } of deviceLocales) {
    if (isSupported(languageCode)) {
      return { language: languageCode, locale: languageTag, units };
    }
  }
  return { language: 'en', locale: 'en', units };
}
