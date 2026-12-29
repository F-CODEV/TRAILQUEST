/** What a few iOS releases refuse to store, so that tests hold the app to it. */
export const SECURE_STORE_LIMIT = 2048;

/** `expo-secure-store` in memory: the Keychain and Keystore only exist on a device. */
export function createFakeSecureStore() {
  const items = new Map<string, string>();

  return {
    items,
    getItem: (key: string) => items.get(key) ?? null,
    setItemAsync: (key: string, value: string) => {
      if (!/^[\w.-]+$/.test(key)) return Promise.reject(new Error('Invalid key'));
      if (new TextEncoder().encode(value).length > SECURE_STORE_LIMIT) {
        return Promise.reject(new Error('Value too large'));
      }
      items.set(key, value);
      return Promise.resolve();
    },
    deleteItemAsync: (key: string) => {
      items.delete(key);
      return Promise.resolve();
    },
  };
}
