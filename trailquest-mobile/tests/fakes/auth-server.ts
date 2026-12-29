/** Supabase Auth as the app sees it: the answers of its REST API. */
import { z } from 'zod';

export const FAKE_AUTH_URL = 'http://127.0.0.1:54321';

const endpointSchema = z.enum([
  'token:password',
  'token:refresh_token',
  'token:pkce',
  'signup',
  'recover',
  'user',
  'logout',
]);

export type Endpoint = z.infer<typeof endpointSchema>;

type Reply = () => Promise<Response>;

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json',
      'x-supabase-api-version': '2024-01-01',
    },
  });

export const reply = {
  ok: (body: unknown) => () => Promise.resolve(json(200, body)),
  error: (status: number, code: string) => () =>
    Promise.resolve(json(status, { code, message: code })),
  /** What a Wi-Fi that asks to sign in answers to anything. */
  page: (status: number) => () =>
    Promise.resolve(new Response('<html>Sign in to the Wi-Fi</html>', { status })),
  offline: () => Promise.reject(new TypeError('Network request failed')),
};

export const fakeUser = {
  id: '4f9c2a1e-8b7d-4c3a-9e2f-1a6b5c4d3e2f',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'ana@example.com',
  app_metadata: {},
  user_metadata: {},
  created_at: '2026-01-01T00:00:00Z',
};

/** A session whose access token ends in `seconds`; negative when it already did. */
export const fakeSession = (name = 'first', seconds = 3600) => ({
  access_token: `access-${name}`,
  refresh_token: `refresh-${name}`,
  token_type: 'bearer',
  expires_in: seconds,
  expires_at: Math.floor(Date.now() / 1000) + seconds,
  user: fakeUser,
});

export interface Call {
  readonly endpoint: Endpoint;
  readonly body: unknown;
  readonly authorization: string | null;
  readonly redirectTo: string | null;
}

export function createFakeAuthServer() {
  const calls: Call[] = [];
  const replies: Record<Endpoint, Reply> = {
    'token:password': reply.ok(fakeSession('signed-in')),
    'token:refresh_token': reply.ok(fakeSession('renewed')),
    'token:pkce': reply.ok(fakeSession('from-link')),
    signup: reply.ok(fakeUser),
    recover: reply.ok({}),
    user: reply.ok(fakeUser),
    logout: () => Promise.resolve(new Response(null, { status: 204 })),
  };

  const send: typeof fetch = (input, init) => {
    const url = new URL(
      typeof input === 'string' ? input : 'url' in input ? input.url : input,
    );
    const path = url.pathname.replace('/auth/v1/', '');
    const grant = url.searchParams.get('grant_type');
    const endpoint = endpointSchema.parse(grant === null ? path : `${path}:${grant}`);
    const body: unknown =
      typeof init?.body === 'string' ? JSON.parse(init.body) : undefined;
    calls.push({
      endpoint,
      body,
      authorization: new Headers(init?.headers).get('authorization'),
      redirectTo: url.searchParams.get('redirect_to'),
    });
    return replies[endpoint]();
  };

  return {
    fetch: send,
    calls,
    callsTo: (endpoint: Endpoint) => calls.filter((call) => call.endpoint === endpoint),
    on: (endpoint: Endpoint, next: Reply) => {
      replies[endpoint] = next;
    },
  };
}
