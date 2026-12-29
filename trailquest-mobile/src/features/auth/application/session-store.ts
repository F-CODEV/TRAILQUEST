/**
 * Whether there is a session on this device, which is not whether the server can
 * be reached: the app opens without Internet. The adapter of Supabase Auth keeps
 * it up to date.
 */
let signedIn = false;
const listeners = new Set<() => void>();

export const sessionStore = {
  isSignedIn: () => signedIn,
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  set: (next: boolean) => {
    if (next === signedIn) return;
    signedIn = next;
    for (const listener of listeners) listener();
  },
};
