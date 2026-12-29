/** Puts the auth of this app together with the services of the device. */
import {
  AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
  deleteItemAsync,
  getItem,
  setItemAsync,
} from 'expo-secure-store';
import { AppState } from 'react-native';

import { readSupabaseConfig } from '@/core/config/supabase-config';
import { installWebCrypto } from '@/core/crypto/web-crypto';

import type { Auth, Outcome } from './application/auth';
import { sessionStore } from './application/session-store';
import type { SecureStore } from './infrastructure/secure-session-storage';
import { createSupabaseAuth } from './infrastructure/supabase-auth';

// Readable with the screen locked, for what syncs during a run, and never copied
// to another device with a backup.
const options = { keychainAccessible: AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY };

const secureStore: SecureStore = {
  getItem: (key) => getItem(key, options),
  setItemAsync: (key, value) => setItemAsync(key, value, options),
  deleteItemAsync: (key) => deleteItemAsync(key, options),
};

const unavailable = (): Promise<Outcome> =>
  Promise.resolve({ ok: false, failure: 'unavailable' });

/** A build without its variables still opens, and says that it cannot sign in. */
const unconfigured: Auth = {
  signIn: unavailable,
  signUp: unavailable,
  signOut: () => Promise.resolve(),
  requestPasswordReset: unavailable,
  openEmailLink: unavailable,
  changePassword: unavailable,
  accessToken: () => Promise.resolve({ status: 'signed-out' }),
};

function start(): { readonly auth: Auth; readonly stop: () => void } {
  const config = readSupabaseConfig();
  if (config === null) return { auth: unconfigured, stop: () => undefined };

  installWebCrypto();
  const supabase = createSupabaseAuth({
    config,
    store: secureStore,
    fetch: (input, init) => fetch(input, init),
    onSessionChange: sessionStore.set,
  });
  const appState = AppState.addEventListener('change', (state) => {
    supabase.setActive(state === 'active');
  });

  return {
    auth: supabase,
    stop: () => {
      appState.remove();
      supabase.dispose();
    },
  };
}

let running: ReturnType<typeof start> | undefined;

/**
 * The auth of the app. The first call reads the stored session, before it
 * returns, so the first frame is already the right one.
 */
export function auth(): Auth {
  running ??= start();
  return running.auth;
}

/** Forgets what is in memory, as closing the app does. For tests. */
export function resetAuth(): void {
  running?.stop();
  running = undefined;
  sessionStore.set(false);
}
