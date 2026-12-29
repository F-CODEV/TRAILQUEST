import { useLocales } from 'expo-localization';

import { resolveLocale, type AppLocale } from './locale';
import { messages, type Messages } from './messages';

/** Texts and formatting options for the current language of the device. */
export function useI18n(): AppLocale & { readonly t: Messages } {
  const appLocale = resolveLocale(useLocales());

  return { ...appLocale, t: messages[appLocale.language] };
}
