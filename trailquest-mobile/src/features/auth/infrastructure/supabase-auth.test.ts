import Storage from 'expo-sqlite/kv-store';

import {
  createFakeAuthServer,
  FAKE_AUTH_URL,
  fakeSession,
  reply,
} from '../../../../tests/fakes/auth-server';
import { createFakeSecureStore } from '../../../../tests/fakes/secure-store';
import { createSecureSessionStorage } from './secure-session-storage';
import {
  createSupabaseAuth,
  EMAIL_COOLDOWN_MS,
  type SupabaseAuth,
} from './supabase-auth';

/** Longer than all the retries of a renewal that cannot reach the server. */
const RETRIES_MS = 40_000;

const running: SupabaseAuth[] = [];

async function setUp({ stored }: { stored?: ReturnType<typeof fakeSession> } = {}) {
  const server = createFakeAuthServer();
  const store = createFakeSecureStore();
  const storage = createSecureSessionStorage(store);
  if (stored !== undefined) {
    await storage.setItem('trailquest.session', JSON.stringify(stored));
  }
  const changes: boolean[] = [];
  /** Opens the app: what is in the store is what survives closing it. */
  const open = () => {
    const auth = createSupabaseAuth({
      config: { url: FAKE_AUTH_URL, publishableKey: 'sb_publishable_test' },
      store,
      fetch: server.fetch,
      onSessionChange: (signedIn) => changes.push(signedIn),
    });
    running.push(auth);
    return auth;
  };
  const storedToken = () => {
    const value = storage.getItem('trailquest.session');
    return value === null ? null : /access-[\w-]+/.exec(value)?.[0];
  };

  return { server, store, open, changes, storedToken };
}

/** Lets a call finish that waits between retries. */
const settle = async <T>(pending: Promise<T>) => {
  await jest.advanceTimersByTimeAsync(RETRIES_MS);
  return pending;
};

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(async () => {
  for (const auth of running.splice(0)) auth.dispose();
  await jest.advanceTimersByTimeAsync(RETRIES_MS);
  jest.useRealTimers();
});

describe('opening the app', () => {
  it('knows at once that nobody signed in', async () => {
    const { open, changes } = await setUp();

    const auth = open();

    expect(changes).toEqual([false]);
    await expect(auth.accessToken()).resolves.toEqual({ status: 'signed-out' });
  });

  it('knows at once that there is a session, even with its token expired', async () => {
    const { open, changes, server } = await setUp({ stored: fakeSession('old', -60) });
    server.on('token:refresh_token', reply.offline);

    open();

    expect(changes).toEqual([true]);
    await jest.advanceTimersByTimeAsync(RETRIES_MS);
    expect(changes).not.toContain(false);
  });
});

describe('renewing the token', () => {
  it('asks for a new one when it expired, and keeps it', async () => {
    const { open, server, storedToken, changes } = await setUp({
      stored: fakeSession('old', -60),
    });

    const token = await settle(open().accessToken());

    expect(token).toEqual({ status: 'available', token: 'access-renewed' });
    expect(server.callsTo('token:refresh_token')[0]?.body).toEqual({
      refresh_token: 'refresh-old',
    });
    expect(storedToken()).toBe('access-renewed');
    expect(changes).not.toContain(false);
  });

  it('renews it before it expires while the app is in front', async () => {
    const { open, storedToken } = await setUp({ stored: fakeSession('old', 100) });
    open();

    await jest.advanceTimersByTimeAsync(RETRIES_MS);

    expect(storedToken()).toBe('access-renewed');
  });

  it.each([
    ['there is no network', reply.offline],
    ['the server is down', reply.error(503, 'unexpected_failure')],
    ['there are too many requests', reply.error(429, 'over_request_rate_limit')],
    ['a Wi-Fi asks to sign in', reply.page(200)],
    ['a proxy blocks it', reply.page(403)],
  ])('keeps the session when %s', async (_, failure) => {
    const { open, server, storedToken, changes } = await setUp({
      stored: fakeSession('old', -60),
    });
    server.on('token:refresh_token', failure);
    const auth = open();

    const token = await settle(auth.accessToken());

    expect(token).toEqual({ status: 'offline' });
    expect(storedToken()).toBe('access-old');
    expect(changes).not.toContain(false);
  });

  it('renews it later, when the server can be reached again', async () => {
    const { open, server, storedToken } = await setUp({
      stored: fakeSession('old', -60),
    });
    server.on('token:refresh_token', reply.offline);
    const auth = open();
    await settle(auth.accessToken());

    server.on('token:refresh_token', reply.ok(fakeSession('renewed')));
    // Past the pause that follows a failure.
    await jest.advanceTimersByTimeAsync(2 * 60_000);

    expect(storedToken()).toBe('access-renewed');
  });

  it.each(['refresh_token_not_found', 'session_expired', 'user_banned'])(
    'ends the session when the server rejects it with %s',
    async (code) => {
      const { open, server, store, changes } = await setUp({
        stored: fakeSession('old', -60),
      });
      server.on('token:refresh_token', reply.error(400, code));

      const token = await settle(open().accessToken());

      expect(token).toEqual({ status: 'signed-out' });
      expect(changes.at(-1)).toBe(false);
      expect(store.items.size).toBe(0);
    },
  );
});

describe('signing in and out', () => {
  it('stores the session only in the secure store', async () => {
    const { open, storedToken, changes } = await setUp();
    const plain = jest.spyOn(Storage, 'setItemSync');

    const outcome = await settle(open().signIn('ana@example.com', 'correct horse'));

    expect(outcome).toEqual({ ok: true });
    expect(changes.at(-1)).toBe(true);
    expect(storedToken()).toBe('access-signed-in');
    expect(plain).not.toHaveBeenCalled();
  });

  it.each([
    [reply.error(400, 'invalid_credentials'), 'invalid-credentials'],
    [reply.error(400, 'email_not_confirmed'), 'email-not-confirmed'],
    [reply.error(429, 'over_request_rate_limit'), 'too-many-attempts'],
    [reply.error(500, 'unexpected_failure'), 'unavailable'],
    [reply.offline, 'offline'],
  ])('says why it could not sign in', async (failure, expected) => {
    const { open, server, changes } = await setUp();
    server.on('token:password', failure);

    const outcome = await settle(open().signIn('ana@example.com', 'correct horse'));

    expect(outcome).toEqual({ ok: false, failure: expected });
    expect(changes).not.toContain(true);
  });

  it('removes the session and revokes it on the server', async () => {
    const { open, server, store, changes } = await setUp({ stored: fakeSession('old') });

    await settle(open().signOut());

    expect(changes.at(-1)).toBe(false);
    expect(store.items.size).toBe(0);
    expect(server.callsTo('logout')[0]?.authorization).toBe('Bearer access-old');
  });

  it('signs out without a network and without waiting for it', async () => {
    const { open, server, store, changes } = await setUp({
      stored: fakeSession('old', -60),
    });
    server.on('token:refresh_token', reply.offline);
    server.on('logout', reply.offline);
    const auth = open();

    // No timer runs: nothing waits for a retry.
    await auth.signOut();

    expect(changes.at(-1)).toBe(false);
    expect(store.items.size).toBe(0);
    await jest.advanceTimersByTimeAsync(RETRIES_MS);
    expect(store.items.size).toBe(0);
  });

  it('does not bring back a session that a late renewal returns', async () => {
    const { open, server, store, changes } = await setUp({
      stored: fakeSession('old', -60),
    });
    let arrive: (response: Promise<Response>) => void = () => undefined;
    server.on(
      'token:refresh_token',
      () =>
        new Promise((resolve) => {
          arrive = resolve;
        }),
    );
    const auth = open();
    await jest.advanceTimersByTimeAsync(0);
    expect(server.callsTo('token:refresh_token')).toHaveLength(1);

    await auth.signOut();
    arrive(reply.ok(fakeSession('renewed'))());
    await jest.advanceTimersByTimeAsync(RETRIES_MS);

    expect(store.items.size).toBe(0);
    expect(changes.at(-1)).toBe(false);
  });
});

describe('a renewal that answers while the session is being removed', () => {
  it('does not save it again', async () => {
    const { open, server, store, changes } = await setUp({
      stored: fakeSession('old', -60),
    });
    let arrive: (response: Promise<Response>) => void = () => undefined;
    server.on(
      'token:refresh_token',
      () =>
        new Promise((resolve) => {
          arrive = resolve;
        }),
    );
    // The secure store of the device takes its time to delete.
    const remove = store.deleteItemAsync;
    let finish: () => void = () => undefined;
    const slow = new Promise<void>((resolve) => {
      finish = resolve;
    });
    jest
      .spyOn(store, 'deleteItemAsync')
      .mockImplementation((key) => slow.then(() => remove(key)));
    const auth = open();
    await jest.advanceTimersByTimeAsync(0);

    const leaving = auth.signOut();
    arrive(reply.ok(fakeSession('renewed'))());
    await jest.advanceTimersByTimeAsync(0);
    finish();
    await settle(leaving);

    expect(store.items.size).toBe(0);
    expect(changes.at(-1)).toBe(false);
  });
});

describe('emails that do not tell who has an account', () => {
  const password = 'correct horse';

  it.each([
    reply.error(422, 'user_already_exists'),
    reply.error(422, 'email_exists'),
    reply.error(429, 'over_email_send_rate_limit'),
    reply.error(400, 'email_address_not_authorized'),
    reply.error(500, 'unexpected_failure'),
  ])('answers a sign up like any other', async (answer) => {
    const { open, server } = await setUp();
    server.on('signup', answer);

    await expect(settle(open().signUp('ana@example.com', password))).resolves.toEqual({
      ok: true,
    });
  });

  it.each([
    [reply.error(422, 'weak_password'), 'weak-password'],
    [reply.error(422, 'signup_disabled'), 'unavailable'],
    [reply.error(503, 'unexpected_failure'), 'unavailable'],
    [reply.offline, 'offline'],
  ])('reports what does not depend on the account', async (answer, failure) => {
    const { open, server } = await setUp();
    server.on('signup', answer);

    await expect(settle(open().signUp('ana@example.com', password))).resolves.toEqual({
      ok: false,
      failure,
    });
  });

  it.each([
    reply.ok({}),
    reply.error(400, 'email_address_not_authorized'),
    reply.error(429, 'over_email_send_rate_limit'),
    reply.error(400, 'user_banned'),
    reply.error(500, 'unexpected_failure'),
  ])('answers a request for a new password like any other', async (answer) => {
    const { open, server } = await setUp();
    server.on('recover', answer);

    await expect(settle(open().requestPasswordReset('ana@example.com'))).resolves.toEqual(
      { ok: true },
    );
  });

  it('asks for the links that open the app', async () => {
    const { open, server } = await setUp();
    const auth = open();

    await settle(auth.signUp('ana@example.com', password));
    await settle(auth.requestPasswordReset('ana@example.com'));

    expect(server.callsTo('signup')[0]?.redirectTo).toMatch(
      /^trailquest:\/\/sign-in\?sb_flow_id=[\w-]+$/,
    );
    expect(server.callsTo('recover')[0]?.redirectTo).toMatch(
      /^trailquest:\/\/reset-password\?sb_flow_id=[\w-]+$/,
    );
  });

  it('does not ask again for the same email within a minute', async () => {
    const { open, server } = await setUp();
    const auth = open();

    await settle(auth.requestPasswordReset('ana@example.com'));
    await expect(auth.requestPasswordReset('Ana@example.com')).resolves.toEqual({
      ok: true,
    });
    expect(server.callsTo('recover')).toHaveLength(1);

    await settle(auth.requestPasswordReset('bruno@example.com'));
    expect(server.callsTo('recover')).toHaveLength(2);
    await jest.advanceTimersByTimeAsync(EMAIL_COOLDOWN_MS);
    await settle(auth.requestPasswordReset('ana@example.com'));
    expect(server.callsTo('recover')).toHaveLength(3);
  });

  it('does ask again when the first request did not reach the server', async () => {
    const { open, server } = await setUp();
    server.on('recover', reply.offline);
    const auth = open();
    await settle(auth.requestPasswordReset('ana@example.com'));

    server.on('recover', reply.ok({}));
    await settle(auth.requestPasswordReset('ana@example.com'));

    expect(server.callsTo('recover')).toHaveLength(2);
  });
});

describe('the link of an email', () => {
  /** The flow id that the request put in the link. */
  const askForLink = async (context: Awaited<ReturnType<typeof setUp>>) => {
    const auth = context.open();
    await settle(auth.requestPasswordReset('ana@example.com'));
    const redirect = context.server.callsTo('recover')[0]?.redirectTo ?? '';
    return new URL(redirect).searchParams.get('sb_flow_id') ?? undefined;
  };

  it('opens a session, also after closing the app', async () => {
    const context = await setUp();
    const flowId = await askForLink(context);
    const reopened = context.open();

    const outcome = await settle(reopened.openEmailLink({ code: 'code-1', flowId }));

    expect(outcome).toEqual({ ok: true });
    expect(context.storedToken()).toBe('access-from-link');
    expect(context.changes.at(-1)).toBe(true);
  });

  it('uses its code once, however many times it arrives', async () => {
    const context = await setUp();
    const flowId = await askForLink(context);
    const auth = context.open();

    const outcomes = await settle(
      Promise.all([
        auth.openEmailLink({ code: 'code-1', flowId }),
        auth.openEmailLink({ code: 'code-1', flowId }),
      ]),
    );

    expect(outcomes).toEqual([{ ok: true }, { ok: true }]);
    expect(context.server.callsTo('token:pkce')).toHaveLength(1);
  });

  it('is checked again after signing out', async () => {
    const context = await setUp();
    const flowId = await askForLink(context);
    const auth = context.open();
    await settle(auth.openEmailLink({ code: 'code-1', flowId }));
    await settle(auth.signOut());

    const outcome = await settle(auth.openEmailLink({ code: 'code-1', flowId }));

    expect(outcome).toEqual({ ok: false, failure: 'invalid-link' });
  });

  it('is refused on a phone that did not ask for it', async () => {
    const { open, server } = await setUp();

    const outcome = await settle(open().openEmailLink({ code: 'code-1' }));

    expect(outcome).toEqual({ ok: false, failure: 'invalid-link' });
    expect(server.callsTo('token:pkce')).toHaveLength(0);
  });

  it.each([
    [reply.error(404, 'flow_state_not_found'), 'invalid-link'],
    [reply.offline, 'offline'],
  ])('says why it did not work', async (answer, failure) => {
    const context = await setUp();
    const flowId = await askForLink(context);
    context.server.on('token:pkce', answer);

    const outcome = await settle(
      context.open().openEmailLink({ code: 'code-1', flowId }),
    );

    expect(outcome).toEqual({ ok: false, failure });
  });
});

describe('changing the password', () => {
  it('writes the new one with the session of the link', async () => {
    const { open, server } = await setUp({ stored: fakeSession('old') });

    await expect(settle(open().changePassword('battery staple'))).resolves.toEqual({
      ok: true,
    });
    expect(server.callsTo('user')[0]).toMatchObject({
      authorization: 'Bearer access-old',
      body: { password: 'battery staple' },
    });
  });

  it.each([
    [reply.error(422, 'same_password'), 'same-password'],
    [reply.error(422, 'weak_password'), 'weak-password'],
    [reply.offline, 'offline'],
  ])('says why it did not change', async (answer, failure) => {
    const { open, server } = await setUp({ stored: fakeSession('old') });
    server.on('user', answer);

    await expect(settle(open().changePassword('battery staple'))).resolves.toEqual({
      ok: false,
      failure,
    });
  });

  it('asks for another link without a session', async () => {
    const { open } = await setUp();

    await expect(settle(open().changePassword('battery staple'))).resolves.toEqual({
      ok: false,
      failure: 'invalid-link',
    });
  });
});
