import { AuthClient, isAuthSessionMissingError } from '@supabase/auth-js';
import { z } from 'zod';

import type { SupabaseConfig } from '@/core/config/supabase-config';
import { appLink } from '@/core/navigation/deep-link';

import type { Auth, Outcome } from '../application/auth';
import {
  failed,
  failureOf,
  recoveryOutcome,
  signUpOutcome,
  succeeded,
} from './auth-failure';
import { guardRefresh } from './refresh-guard';
import { createSecureSessionStorage, type SecureStore } from './secure-session-storage';

const STORAGE_KEY = 'trailquest.session';

/**
 * How long Supabase takes to accept another email for the same address. Asking
 * earlier is not sent: the server would refuse it, and the link of the email
 * already sent would stop working (ADR-015).
 */
export const EMAIL_COOLDOWN_MS = 60_000;

const storedSessionSchema = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1),
});

export interface SupabaseAuthDependencies {
  readonly config: SupabaseConfig;
  readonly store: SecureStore;
  readonly fetch: typeof fetch;
  readonly onSessionChange: (signedIn: boolean) => void;
}

export interface SupabaseAuth extends Auth {
  /** The token is only renewed while the app is in front. */
  setActive(active: boolean): void;
  dispose(): void;
}

export function createSupabaseAuth({
  config,
  store,
  fetch: send,
  onSessionChange,
}: SupabaseAuthDependencies): SupabaseAuth {
  const storage = createSecureSessionStorage(store);

  const storedSession = () => {
    const stored = storage.getItem(STORAGE_KEY);
    if (stored === null) return null;
    try {
      return storedSessionSchema.safeParse(JSON.parse(stored)).data ?? null;
    } catch {
      return null;
    }
  };
  // What is stored is what counts: a renewal that cannot reach the server leaves
  // it in place, and a session that the server rejects is removed from it.
  const publish = () => {
    onSessionChange(storedSession() !== null);
  };
  publish();

  const client = new AuthClient({
    url: `${config.url}/auth/v1`,
    headers: { apikey: config.publishableKey },
    storageKey: STORAGE_KEY,
    storage,
    fetch: guardRefresh(send),
    flowType: 'pkce',
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    // Each email says which secret is its own, so asking for another one does not
    // break the first.
    experimental: { appendPkceFlowIdToRedirects: true },
  });
  const { data } = client.onAuthStateChange(publish);

  /** The library throws what is not an auth error, such as a full store. */
  const attempt = async (operation: () => Promise<Outcome>): Promise<Outcome> => {
    try {
      return await operation();
    } catch {
      return failed('unexpected');
    }
  };

  const askedAt = new Map<string, number>();
  const askForEmail = async (
    request: string,
    operation: () => Promise<Outcome>,
  ): Promise<Outcome> => {
    const last = askedAt.get(request);
    if (last !== undefined && Date.now() - last < EMAIL_COOLDOWN_MS) return succeeded;
    const outcome = await attempt(operation);
    if (outcome.ok) askedAt.set(request, Date.now());
    return outcome;
  };

  /** A code works once, and a link can arrive or be drawn twice. */
  const opened = new Map<string, Promise<Outcome>>();

  return {
    signIn: (email, password) =>
      attempt(async () => {
        const { error } = await client.signInWithPassword({ email, password });
        return error === null ? succeeded : failed(failureOf(error));
      }),

    signUp: (email, password) =>
      askForEmail(`sign-up ${email.toLowerCase()}`, async () => {
        const { error } = await client.signUp({
          email,
          password,
          options: { emailRedirectTo: appLink('sign-in') },
        });
        return signUpOutcome(error);
      }),

    requestPasswordReset: (email) =>
      askForEmail(`recovery ${email.toLowerCase()}`, async () => {
        const { error } = await client.resetPasswordForEmail(email, {
          redirectTo: appLink('reset-password'),
        });
        return recoveryOutcome(error);
      }),

    openEmailLink: ({ code, flowId }) => {
      const known = opened.get(code);
      if (known !== undefined) return known;

      const outcome = attempt(async () => {
        const { error } = await client.exchangeCodeForSession(
          code,
          flowId === undefined ? {} : { flowId },
        );
        if (error === null) {
          askedAt.clear();
          return succeeded;
        }
        return failed(failureOf(error) === 'offline' ? 'offline' : 'invalid-link');
      });
      opened.set(code, outcome);
      return outcome;
    },

    changePassword: (password) =>
      attempt(async () => {
        const { error } = await client.updateUser({ password });
        if (error === null) return succeeded;
        // The session of the link ended before the password was written.
        if (isAuthSessionMissingError(error)) return failed('invalid-link');
        return failed(failureOf(error));
      }),

    signOut: async () => {
      // Not through the library first: without a network it would spend half a
      // minute trying to renew an expired token before removing anything.
      const token = storedSession()?.access_token;
      await storage.removeItem(STORAGE_KEY);
      publish();
      // A link opened before must be checked again: its session is gone.
      opened.clear();
      // Revoking it on the server is worth trying, not waiting for.
      if (token !== undefined) {
        void client.admin.signOut(token, 'local').catch(() => undefined);
      }
    },

    accessToken: async () => {
      const { data: current } = await client.getSession();
      if (current.session !== null) {
        return { status: 'available', token: current.session.access_token };
      }
      return { status: storedSession() === null ? 'signed-out' : 'offline' };
    },

    setActive: (active) => {
      void (active ? client.startAutoRefresh() : client.stopAutoRefresh());
    },

    dispose: () => {
      data.subscription.unsubscribe();
      // Starting is what turns the renewal on, so stop it after that.
      void client.initialize().then(() => client.stopAutoRefresh());
    },
  };
}
