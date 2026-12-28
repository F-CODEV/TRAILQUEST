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
