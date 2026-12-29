import { unwrapDevLaunchURL } from 'expo-linking';

import { resolveDeepLink } from '@/core/navigation/deep-link';

/** Every link from outside the app passes through here before it opens a route. */
export function redirectSystemPath({ path }: { path: string }) {
  // A development build receives its own launcher links through the same scheme.
  return resolveDeepLink(unwrapDevLaunchURL(path));
}
