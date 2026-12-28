import { FixedWindow } from './fixed-window.js';

/** A window of ten seconds on a clock that the test moves. */
function windowOfTenSeconds(limit: number) {
  const clock = { now: 0 };
  const counter = new FixedWindow(limit, 10_000, () => clock.now);
  return { clock, counter };
}

describe('FixedWindow', () => {
  it('allows each key as many hits as the limit', () => {
    const { counter } = windowOfTenSeconds(2);

    expect(counter.take('ana').allowed).toBe(true);
    expect(counter.take('ana').allowed).toBe(true);
    expect(counter.take('ana').allowed).toBe(false);
    expect(counter.take('bruno').allowed).toBe(true);
  });

  it('says how many seconds are left, rounded up', () => {
    const { clock, counter } = windowOfTenSeconds(1);
    counter.take('ana');

    clock.now = 2_500;
    expect(counter.take('ana')).toEqual({
      allowed: false,
      retryAfterSeconds: 8,
    });
    clock.now = 9_999;
    expect(counter.take('ana')).toEqual({
      allowed: false,
      retryAfterSeconds: 1,
    });
  });

  it('starts again once the window is over', () => {
    const { clock, counter } = windowOfTenSeconds(1);
    counter.take('ana');

    clock.now = 10_000;

    expect(counter.take('ana').allowed).toBe(true);
  });

  it('does not count a hit that was given back', () => {
    const { counter } = windowOfTenSeconds(1);
    const hit = counter.take('ana');

    if (hit.allowed) hit.giveBack();

    expect(counter.take('ana').allowed).toBe(true);
    expect(counter.take('ana').allowed).toBe(false);
  });

  it('gives nothing back to a later window', () => {
    const { clock, counter } = windowOfTenSeconds(1);
    const old = counter.take('ana');
    clock.now = 10_000;
    counter.take('ana');

    if (old.allowed) old.giveBack();

    expect(counter.take('ana').allowed).toBe(false);
  });

  it('forgets the keys whose window is over', () => {
    const { clock, counter } = windowOfTenSeconds(1);
    counter.take('ana');
    counter.take('bruno');

    clock.now = 10_000;
    counter.take('carla');

    expect(counter.size).toBe(1);
  });
});
