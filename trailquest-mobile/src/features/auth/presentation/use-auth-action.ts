import { useRef, useState } from 'react';

import type { AuthFailure, Outcome } from '../application/auth';

/** Runs one operation at a time and keeps why it failed. */
export function useAuthAction() {
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<AuthFailure>();
  // The state changes on the next frame; a second press can arrive before it.
  const running = useRef(false);

  const run = async (action: () => Promise<Outcome>, onSuccess?: () => void) => {
    if (running.current) return;
    running.current = true;
    setPending(true);
    setFailure(undefined);
    const outcome = await action();
    running.current = false;
    setPending(false);
    if (outcome.ok) onSuccess?.();
    else setFailure(outcome.failure);
  };

  return { pending, failure, run };
}
