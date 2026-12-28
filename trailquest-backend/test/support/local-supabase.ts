/** Accounts and access tokens from the local Supabase Auth. */
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';

export const LOCAL_SUPABASE_URL = 'http://127.0.0.1:54321';

const statusSchema = z.object({ PUBLISHABLE_KEY: z.string().min(1) });
let publishableKey: string | undefined;

/** Asked to the running stack, so that no key is written in the repository. */
function localPublishableKey(): string {
  publishableKey ??= statusSchema.parse(
    JSON.parse(
      execFileSync('pnpm', ['exec', 'supabase', 'status', '-o', 'json'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
        shell: process.platform === 'win32',
      }),
    ),
  ).PUBLISHABLE_KEY;
  return publishableKey;
}

const sessionSchema = z.object({
  access_token: z.string(),
  user: z.object({ id: z.uuid() }),
});

export interface Account {
  id: string;
  token: string;
}

/**
 * Registers a new account. `metadata` becomes its `user_metadata`, and
 * `audience` the `aud` of its token.
 */
export async function signUp({
  metadata = {},
  audience,
}: {
  metadata?: Record<string, unknown>;
  audience?: string;
} = {}): Promise<Account> {
  const response = await fetch(`${LOCAL_SUPABASE_URL}/auth/v1/signup`, {
    method: 'POST',
    headers: {
      apikey: localPublishableKey(),
      'content-type': 'application/json',
      ...(audience === undefined ? {} : { 'x-jwt-aud': audience }),
    },
    body: JSON.stringify({
      email: `${randomUUID()}@example.com`,
      password: randomUUID(),
      data: metadata,
    }),
  });
  if (!response.ok) {
    throw new Error(`Sign-up answered ${response.status}`);
  }
  const session = sessionSchema.parse(await response.json());
  return { id: session.user.id, token: session.access_token };
}
