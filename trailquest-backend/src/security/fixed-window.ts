export type Hit =
  | { allowed: true; giveBack: () => void }
  | { allowed: false; retryAfterSeconds: number };

interface Count {
  hits: number;
  endsAt: number;
}

/**
 * Counts hits per key, in windows that start with the first one. The counts
 * live in this process: with more than one instance, each has its own.
 */
export class FixedWindow {
  private readonly counts = new Map<string, Count>();
  private nextSweep = 0;

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    // Monotonic: changing the date of the machine does not move a window.
    private readonly now: () => number = () => performance.now(),
  ) {}

  /** How many keys are being counted. */
  get size(): number {
    return this.counts.size;
  }

  take(key: string): Hit {
    const now = this.now();
    this.sweep(now);
    let count = this.counts.get(key);
    if (count === undefined || count.endsAt <= now) {
      count = { hits: 0, endsAt: now + this.windowMs };
      this.counts.set(key, count);
    }
    if (count.hits >= this.limit) {
      const retryAfterSeconds = Math.ceil((count.endsAt - now) / 1000);
      return { allowed: false, retryAfterSeconds };
    }
    count.hits += 1;
    const taken = count;
    return {
      allowed: true,
      giveBack: () => {
        taken.hits -= 1;
      },
    };
  }

  /** Once per window, so that keys that left do not pile up in memory. */
  private sweep(now: number): void {
    if (now < this.nextSweep) return;
    for (const [key, { endsAt }] of this.counts) {
      if (endsAt <= now) this.counts.delete(key);
    }
    this.nextSweep = now + this.windowMs;
  }
}
