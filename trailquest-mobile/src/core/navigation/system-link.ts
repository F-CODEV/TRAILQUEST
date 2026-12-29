import { unwrapDevLaunchURL } from 'expo-linking';

import { resolveDeepLink } from './deep-link';

/**
 * The path to open for a link as the system delivers it. A development build also
 * receives the links of its launcher, which name the development server and put the
 * route after `/--`.
 */
export function resolveSystemLink(link: string): string {
  const target = unwrapDevLaunchURL(link);
  const fromLauncher = target !== link && /^https?:\/\//i.test(target);

  return resolveDeepLink(
    fromLauncher ? new URL(target).pathname.replace(/^\/--/, '') : target,
  );
}
