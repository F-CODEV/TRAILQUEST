/**
 * Whether there is a session. It lives only in memory: H1-09 connects it to
 * Supabase Auth, which restores the session and is the one that signs in.
 */
let signedIn = false;
const listeners = new Set<() => void>();

const change = (next: boolean) => {
  if (next === signedIn) return;
  signedIn = next;
  for (const listener of listeners) listener();
};

export const sessionStore = {
  isSignedIn: () => signedIn,
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  signIn: () => {
    change(true);
  },
  signOut: () => {
    change(false);
  },
};
