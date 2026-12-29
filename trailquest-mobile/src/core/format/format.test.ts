import {
  formatDate,
  formatDistance,
  formatDuration,
  formatPace,
  unitSystemFor,
} from './format';

const spanish = { locale: 'es-ES', units: 'metric' } as const;
const english = { locale: 'en-US', units: 'imperial' } as const;

describe('unitSystemFor', () => {
  it.each([
    ['metric', 'metric'],
    ['us', 'imperial'],
    ['uk', 'imperial'],
    [null, 'metric'],
  ] as const)('maps the %s measurement system to %s units', (system, units) => {
    expect(unitSystemFor(system)).toBe(units);
  });
});

describe('formatDistance', () => {
  it('writes kilometers with the decimal separator of the language', () => {
    expect(formatDistance(5240, spanish)).toEqual({ value: '5,24', unit: 'km' });
    expect(formatDistance(5240, { locale: 'en-US', units: 'metric' })).toEqual({
      value: '5.24',
      unit: 'km',
    });
  });

  it('converts to miles', () => {
    expect(formatDistance(1609.344, english)).toEqual({ value: '1.00', unit: 'mi' });
    expect(formatDistance(1609.344, { locale: 'es-ES', units: 'imperial' })).toEqual({
      value: '1,00',
      unit: 'mi',
    });
  });

  it('writes zero with two decimals', () => {
    expect(formatDistance(0, spanish).value).toBe('0,00');
    expect(formatDistance(0, english).value).toBe('0.00');
  });

  it('groups the thousands of very large values', () => {
    expect(formatDistance(1_000_000_000, spanish).value).toBe('1.000.000,00');
    expect(formatDistance(1_609_344_000, english).value).toBe('1,000,000.00');
  });

  it.each([-1, Number.NaN, Number.POSITIVE_INFINITY])(
    'shows no value for %p meters',
    (meters) => {
      expect(formatDistance(meters, spanish).value).toBe('–');
    },
  );
});

describe('formatPace', () => {
  it('writes minutes and seconds per kilometer', () => {
    expect(formatPace(330, spanish)).toEqual({ value: '5:30', unit: '/km' });
  });

  it('converts to the pace per mile', () => {
    expect(formatPace(330, english)).toEqual({ value: '8:51', unit: '/mi' });
  });

  it('carries rounded seconds into the minutes', () => {
    expect(formatPace(359.6, spanish).value).toBe('6:00');
  });

  it('keeps counting minutes for very slow paces', () => {
    expect(formatPace(99_999, spanish).value).toBe('1666:39');
  });

  it.each([null, 0, -5, Number.NaN, Number.POSITIVE_INFINITY])(
    'stays empty instead of inventing a value for %p',
    (pace) => {
      expect(formatPace(pace, spanish).value).toBe('–:––');
    },
  );
});

describe('formatDuration', () => {
  it.each([
    [0, '0:00'],
    [9.9, '0:09'],
    [725, '12:05'],
    [3600, '1:00:00'],
    [3725, '1:02:05'],
    [3_600_000, '1000:00:00'],
  ])('writes %p seconds as %s', (seconds, text) => {
    expect(formatDuration(seconds)).toBe(text);
  });

  it.each([-1, Number.NaN, Number.POSITIVE_INFINITY])(
    'shows no value for %p seconds',
    (seconds) => {
      expect(formatDuration(seconds)).toBe('–');
    },
  );
});

describe('formatDate', () => {
  const date = new Date('2026-12-28T12:00:00Z');

  it('follows the language', () => {
    expect(formatDate(date, { locale: 'es-ES', timeZone: 'UTC' })).toBe('28 dic 2026');
    expect(formatDate(date, { locale: 'en-US', timeZone: 'UTC' })).toBe('Dec 28, 2026');
  });

  it('shows no value for an invalid date', () => {
    expect(formatDate(new Date('nonsense'), { locale: 'es-ES' })).toBe('–');
  });
});
