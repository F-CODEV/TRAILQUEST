import { z } from 'zod';

const sessionSchema = z.object({ access_token: z.string(), refresh_token: z.string() });

/** How Supabase Auth says why it rejects a request, in any of its versions. */
const rejectionSchema = z.union([
  z.object({ code: z.string() }),
  z.object({ error_code: z.string() }),
  z.object({ error: z.string() }),
]);

const REJECTIONS: ReadonlySet<number> = new Set([400, 401, 403]);

async function isAnswerOfAuth(response: Response): Promise<boolean> {
  if (!response.ok && !REJECTIONS.has(response.status)) return false;
  const schema = response.ok ? sessionSchema : rejectionSchema;
  try {
    const body: unknown = await response.clone().json();
    return schema.safeParse(body).success;
  } catch {
    return false;
  }
}

/**
 * Supabase Auth ends the session when a renewal fails for any reason that is not
 * the network. Only the auth server saying no should do that: a request limit, or
 * the page of a Wi-Fi that asks to sign in, counts as not having reached it.
 */
export function guardRefresh(send: typeof fetch): typeof fetch {
  return async (input, init) => {
    const response = await send(input, init);
    const url =
      typeof input === 'string' ? input : 'url' in input ? input.url : input.href;
    if (!url.includes('/token?grant_type=refresh_token')) return response;
    if (await isAnswerOfAuth(response)) return response;
    throw new TypeError('The auth server did not answer');
  };
}
