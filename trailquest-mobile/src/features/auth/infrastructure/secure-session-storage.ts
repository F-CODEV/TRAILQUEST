import { z } from 'zod';

/** What `expo-secure-store` offers. */
export interface SecureStore {
  getItem(key: string): string | null;
  setItemAsync(key: string, value: string): Promise<void>;
  deleteItemAsync(key: string): Promise<void>;
}

/** Some iOS releases refuse a larger value, and a session is larger (ADR-015). */
const MAX_PART_BYTES = 2048;

/**
 * Where the parts of a value are. There are two slots, and a write fills the one
 * not in use: the header, which is one write, is what changes from the old value
 * to the new one.
 */
const headerSchema = z.object({
  slot: z.enum(['a', 'b']),
  parts: z.number().int().positive(),
});

type Header = z.infer<typeof headerSchema>;

const partKey = (key: string, slot: Header['slot'], index: number) =>
  `${key}.${slot}.${index.toString()}`;

function split(value: string): string[] {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let part = '';
  let size = 0;
  // By code point, so that no part ends in the middle of a character.
  for (const character of value) {
    const bytes = encoder.encode(character).length;
    if (size + bytes > MAX_PART_BYTES) {
      parts.push(part);
      part = '';
      size = 0;
    }
    part += character;
    size += bytes;
  }
  parts.push(part);
  return parts;
}

/**
 * The storage that Supabase Auth writes the session to, all of it in the secure
 * store of the device. Reads are synchronous, so that the first frame already
 * knows whether there is a session.
 */
export function createSecureSessionStorage(store: SecureStore) {
  const readHeader = (key: string): Header | null => {
    const stored = store.getItem(key);
    if (stored === null) return null;
    return headerSchema.parse(JSON.parse(stored));
  };

  /**
   * Being removed counts as removed. Otherwise a renewal that answers meanwhile
   * finds the session still there, and saves it again.
   */
  const removing = new Set<string>();

  const getItem = (key: string): string | null => {
    if (removing.has(key)) return null;
    try {
      const header = readHeader(key);
      if (header === null) return null;
      let value = '';
      for (let index = 0; index < header.parts; index += 1) {
        const part = store.getItem(partKey(key, header.slot, index));
        if (part === null) return null;
        value += part;
      }
      return value;
    } catch {
      // A store that cannot be read, such as one restored to another phone, means
      // that there is no session: the person signs in again.
      return null;
    }
  };

  /** Also removes what an interrupted write may have left. */
  const clearSlot = async (key: string, slot: Header['slot']) => {
    let count = 0;
    while (store.getItem(partKey(key, slot, count)) !== null) count += 1;
    // From the end, so that stopping halfway leaves no part out of reach.
    for (let index = count - 1; index >= 0; index -= 1) {
      await store.deleteItemAsync(partKey(key, slot, index));
    }
  };

  const write = async (key: string, value: string) => {
    let current: Header | null = null;
    try {
      current = readHeader(key);
    } catch {
      // An unreadable header is replaced.
    }
    const slot = current?.slot === 'a' ? 'b' : 'a';
    const parts = split(value);
    await clearSlot(key, slot);
    for (const [index, part] of parts.entries()) {
      await store.setItemAsync(partKey(key, slot, index), part);
    }
    await store.setItemAsync(key, JSON.stringify({ slot, parts: parts.length }));
    if (current !== null) await clearSlot(key, current.slot);
  };

  const remove = async (key: string) => {
    await store.deleteItemAsync(key);
    await clearSlot(key, 'a');
    await clearSlot(key, 'b');
  };

  /** One change at a time: two at once would fill the same slot. */
  let queue: Promise<unknown> = Promise.resolve();
  const inTurn = (change: () => Promise<void>) => {
    const done = queue.then(change);
    queue = done.catch(() => undefined);
    return done;
  };

  return {
    getItem,
    setItem: (key: string, value: string) => inTurn(() => write(key, value)),
    removeItem: (key: string) => {
      removing.add(key);
      return inTurn(() => remove(key)).finally(() => removing.delete(key));
    },
  };
}

export type SecureSessionStorage = ReturnType<typeof createSecureSessionStorage>;
