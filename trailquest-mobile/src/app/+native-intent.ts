import { resolveSystemLink } from '@/core/navigation/system-link';

/** Every link from outside the app passes through here before it opens a route. */
export function redirectSystemPath({ path }: { path: string }) {
  return resolveSystemLink(path);
}
