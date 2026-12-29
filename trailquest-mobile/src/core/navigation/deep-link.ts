import { z } from 'zod';

/** Parameters of the routes that show one challenge or one team. */
export const entityParamsSchema = z.object({ id: z.uuid() });

/** Matches no route, so it shows the screen for unknown routes. */
export const invalidLinkPath = '/invalid-link';

/**
 * Every route that a link from outside the app may open, as path segments. A new
 * route cannot be reached by link until it is listed here.
 */
const allowedSegments = z.union([
  z.tuple([]),
  z.tuple([z.enum(['activity', 'challenges', 'teams', 'profile', 'catalog'])]),
  z.tuple([z.enum(['challenges', 'teams']), entityParamsSchema.shape.id]),
]);

const scheme = /^trailquest:\/\//i;

/**
 * The path to open for a link, which is `invalidLinkPath` when the link is not
 * allowed. No route takes a query or a fragment, so a link with one is rejected.
 */
export function resolveDeepLink(link: string): string {
  const path = link.replace(scheme, '').replace(/^\/+|\/+$/g, '');
  const segments = allowedSegments.safeParse(path === '' ? [] : path.split('/'));

  return segments.success ? `/${segments.data.join('/')}` : invalidLinkPath;
}
