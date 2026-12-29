import { useSyncExternalStore } from 'react';

import { sessionStore } from '../application/session-store';
import { auth } from '../auth';

export function useSession() {
  // Reads the stored session the first time, before the first frame.
  auth();
  const signedIn = useSyncExternalStore(sessionStore.subscribe, sessionStore.isSignedIn);

  return { signedIn };
}
