import { useSyncExternalStore } from 'react';

import { sessionStore } from '../application/session-store';

export function useSession() {
  const signedIn = useSyncExternalStore(sessionStore.subscribe, sessionStore.isSignedIn);

  return { signedIn };
}
