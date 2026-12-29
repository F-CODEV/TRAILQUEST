import { z } from 'zod';

/** Parameters of the routes that show one challenge or one team. */
export const entityParamsSchema = z.object({ id: z.uuid() });

const flowId = z.string().regex(/^[a-zA-Z0-9_-]{8,64}$/);

/**
 * What the screens opened by the links of the emails receive: the code that the
 * app exchanges for a session, or that the link failed.
 */
export const emailLinkParamsSchema = z.object({
  code: z.uuid().optional(),
  sb_flow_id: flowId.optional(),
  link: z.literal('failed').optional(),
});

export type EmailLinkParams = z.infer<typeof emailLinkParamsSchema>;

/** The routes that the links of the emails open (see `redirectTo` in auth). */
const emailLinkRoute = z.enum(['sign-in', 'reset-password']);

/** What Supabase Auth adds to a link that worked. `sb` is its own mark. */
const codeSchema = z.strictObject({
  code: z.uuid(),
  sb_flow_id: flowId.optional(),
  sb: z.literal('').optional(),
});

/** And to one that did not. Its texts are never shown, so they are not kept. */
const failureSchema = z.looseObject({
  error: z.string().min(1),
  code: z.never().optional(),
});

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

/** The link that opens a route of this app from outside it. */
export const appLink = (route: z.infer<typeof emailLinkRoute>) => `trailquest://${route}`;

/**
 * The parameters in the query and in the fragment, or `null` when one is given
 * twice with different values.
 */
function readParams(parts: readonly string[]): Record<string, string> | null {
  const params = new Map<string, string>();
  for (const part of parts) {
    for (const [key, value] of new URLSearchParams(part)) {
      if ((params.get(key) ?? value) !== value) return null;
      params.set(key, value);
    }
  }
  return Object.fromEntries(params);
}

function resolveEmailLink(route: string, parts: readonly string[]): string {
  const params = readParams(parts);
  if (params === null) return invalidLinkPath;
  if (Object.keys(params).length === 0) return `/${route}`;

  const success = codeSchema.safeParse(params);
  if (success.success) {
    const { code, sb_flow_id: flow } = success.data;
    return `/${route}?code=${code}${flow === undefined ? '' : `&sb_flow_id=${flow}`}`;
  }
  return failureSchema.safeParse(params).success
    ? `/${route}?link=failed`
    : invalidLinkPath;
}

/**
 * The path to open for a link, which is `invalidLinkPath` when the link is not
 * allowed. Only the links of the emails take a query or a fragment: any other
 * route with one is rejected.
 */
export function resolveDeepLink(link: string): string {
  const [target = '', ...rest] = link.replace(scheme, '').split(/[?#]/);
  const path = target.replace(/^\/+|\/+$/g, '');

  const emailRoute = emailLinkRoute.safeParse(path);
  if (emailRoute.success) return resolveEmailLink(emailRoute.data, rest);
  if (rest.length > 0) return invalidLinkPath;

  const segments = allowedSegments.safeParse(path === '' ? [] : path.split('/'));
  return segments.success ? `/${segments.data.join('/')}` : invalidLinkPath;
}
