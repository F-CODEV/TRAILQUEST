import { createFakeSecureStore } from '../../../../tests/fakes/secure-store';
import { createSecureSessionStorage } from './secure-session-storage';

const setUp = () => {
  const store = createFakeSecureStore();
  return { store, storage: createSecureSessionStorage(store) };
};
/** Longer than the limit of one entry, with characters of one, two and four bytes. */
const long = 'token-ñ-🏃-'.repeat(600);

describe('createSecureSessionStorage', () => {
  it('gives back what was stored', async () => {
    const { storage } = setUp();

    await storage.setItem('session', 'value');

    expect(storage.getItem('session')).toBe('value');
    expect(storage.getItem('other')).toBeNull();
  });

  it('splits what does not fit in one entry', async () => {
    const { storage, store } = setUp();

    await storage.setItem('session', long);

    expect(storage.getItem('session')).toBe(long);
    expect(store.items.size).toBeGreaterThan(3);
  });

  it('leaves nothing of the previous value behind', async () => {
    const { storage, store } = setUp();

    await storage.setItem('session', long);
    await storage.setItem('session', 'second');
    await storage.setItem('session', 'third');

    expect(storage.getItem('session')).toBe('third');
    // The header and one part.
    expect(store.items.size).toBe(2);
  });

  it('removes every part', async () => {
    const { storage, store } = setUp();
    await storage.setItem('session', long);

    await storage.removeItem('session');

    expect(storage.getItem('session')).toBeNull();
    expect(store.items.size).toBe(0);
  });

  it('keeps the previous value when a write stops halfway', async () => {
    const { storage, store } = setUp();
    await storage.setItem('session', 'first');
    const write = store.setItemAsync;
    let writes = 0;
    jest
      .spyOn(store, 'setItemAsync')
      .mockImplementation((key, value) =>
        ++writes === 2 ? Promise.reject(new Error('full')) : write(key, value),
      );

    await expect(storage.setItem('session', long)).rejects.toThrow('full');

    expect(storage.getItem('session')).toBe('first');
    await storage.removeItem('session');
    expect(store.items.size).toBe(0);
  });

  it('does not let two writes at once mix their parts', async () => {
    const { storage } = setUp();

    await Promise.all([
      storage.setItem('session', long),
      storage.setItem('session', long.toUpperCase()),
    ]);

    expect(storage.getItem('session')).toBe(long.toUpperCase());
  });

  it('reads nothing from a damaged or unreadable store', async () => {
    const { storage, store } = setUp();
    await storage.setItem('session', long);

    store.items.delete('session.a.1');
    expect(storage.getItem('session')).toBeNull();
    store.items.set('session', 'not a header');
    expect(storage.getItem('session')).toBeNull();
    jest.spyOn(store, 'getItem').mockImplementation(() => {
      throw new Error('The key is gone');
    });
    expect(storage.getItem('session')).toBeNull();
  });
});
