/** Accounts and access tokens from the local Supabase Auth. */
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';

export const LOCAL_SUPABASE_URL = 'http://127.0.0.1:54321';

const statusSchema = z.object({
  PUBLISHABLE_KEY: z.string().min(1),
  SECRET_KEY: z.string().min(1),
});
let keys: z.infer<typeof statusSchema> | undefined;

/** Asked to the running stack, so that no key is written in the repository. */
function localKeys(): z.infer<typeof statusSchema> {
  keys ??= statusSchema.parse(
    JSON.parse(
      execFileSync('pnpm', ['exec', 'supabase', 'status', '-o', 'json'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
        shell: process.platform === 'win32',
      }),
    ),
  );
  return keys;
}

const sessionSchema = z.object({
  access_token: z.string(),
  user: z.object({ id: z.uuid() }),
});

export interface Account {
  id: string;
  token: string;
}

async function callAuth(
  path: string,
  key: string,
  body: Record<string, unknown>,
  headers: Record<string, string>,
): Promise<unknown> {
  const response = await fetch(`${LOCAL_SUPABASE_URL}/auth/v1/${path}`, {
    method: 'POST',
    headers: { apikey: key, 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`Auth answered ${response.status} to ${path}`);
  }
  return response.json();
}

/**
 * Registers a new account and signs it in. `metadata` becomes its
 * `user_metadata`, and `audience` the `aud` of its token. The account is created
 * already confirmed: the stack of these tests has no inbox.
 */
export async function signUp({
  metadata = {},
  audience,
}: {
  metadata?: Record<string, unknown>;
  audience?: string;
} = {}): Promise<Account> {
  const { PUBLISHABLE_KEY, SECRET_KEY } = localKeys();
  const credentials = {
    email: `${randomUUID()}@example.com`,
    password: randomUUID(),
  };
  const headers: Record<string, string> =
    audience === undefined ? {} : { 'x-jwt-aud': audience };

  await callAuth(
    'admin/users',
    SECRET_KEY,
    { ...credentials, email_confirm: true, user_metadata: metadata },
    headers,
  );
  const session = sessionSchema.parse(
    await callAuth(
      'token?grant_type=password',
      PUBLISHABLE_KEY,
      credentials,
      headers,
    ),
  );
  return { id: session.user.id, token: session.access_token };
}

const settingsSchema = z.object({
  mailer_autoconfirm: z.boolean(),
  phone_autoconfirm: z.boolean(),
});

/** What the running Auth confirms without asking. */
export async function authSettings() {
  const response = await fetch(`${LOCAL_SUPABASE_URL}/auth/v1/settings`, {
    headers: { apikey: localKeys().PUBLISHABLE_KEY },
  });
  return settingsSchema.parse(await response.json());
}
