import type * as SecureStoreFake from './fakes/secure-store';

// Where the app looks for Supabase in tests. Nothing listens there: tests that
// reach it replace `fetch` with a fake server.
Object.assign(process.env, {
  EXPO_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321',
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test',
});

// The Keychain and Keystore only exist on a device.
jest.mock('expo-secure-store', () => {
  const { createFakeSecureStore } =
    jest.requireActual<typeof SecureStoreFake>('./fakes/secure-store');
  return { ...createFakeSecureStore(), AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 1 };
});

// The key-value store needs SQLite, which only exists on a device.
jest.mock('expo-sqlite/kv-store', () => {
  const items = new Map<string, string>();
  return {
    __esModule: true,
    default: {
      getItemSync: (key: string) => items.get(key) ?? null,
      setItemSync: (key: string, value: string) => items.set(key, value),
      clearSync: () => {
        items.clear();
      },
    },
  };
});
