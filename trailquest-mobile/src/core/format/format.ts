/**
 * Distance, pace, time and date as the user reads them. Unit symbols are the same
 * in both languages; separators and month names follow the locale.
 */

export type UnitSystem = 'metric' | 'imperial';

export interface Measure {
  readonly value: string;
  readonly unit: string;
}

interface Localized {
  /** BCP 47 tag, such as `es-CO`. */
  readonly locale: string;
}

const METERS_PER_KILOMETER = 1000;
const METERS_PER_MILE = 1609.344;

const NO_VALUE = '–';
const NO_PACE = '–:––';

const isAmount = (value: number): boolean => Number.isFinite(value) && value >= 0;

const twoDigits = (value: number): string => value.toString().padStart(2, '0');

/** Road distances in the United States and the United Kingdom are in miles. */
export function unitSystemFor(
  measurementSystem: 'metric' | 'us' | 'uk' | null | undefined,
): UnitSystem {
  return measurementSystem === 'us' || measurementSystem === 'uk' ? 'imperial' : 'metric';
}

export function formatDistance(
  meters: number,
  { locale, units }: Localized & { readonly units: UnitSystem },
): Measure {
  const unit = units === 'metric' ? 'km' : 'mi';
  if (!isAmount(meters)) return { value: NO_VALUE, unit };

  const perUnit = units === 'metric' ? METERS_PER_KILOMETER : METERS_PER_MILE;
  const value = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(meters / perUnit);

  return { value, unit };
}

/** Without a positive pace the value stays empty: it is never invented. */
export function formatPace(
  secondsPerKilometer: number | null,
  { units }: { readonly units: UnitSystem },
): Measure {
  const unit = units === 'metric' ? '/km' : '/mi';
  if (
    secondsPerKilometer === null ||
    !isAmount(secondsPerKilometer) ||
    secondsPerKilometer === 0
  ) {
    return { value: NO_PACE, unit };
  }

  const factor = units === 'metric' ? 1 : METERS_PER_MILE / METERS_PER_KILOMETER;
  const total = Math.round(secondsPerKilometer * factor);

  return { value: `${Math.floor(total / 60)}:${twoDigits(total % 60)}`, unit };
}

/** Elapsed time, as a stopwatch: `m:ss`, or `h:mm:ss` from one hour. */
export function formatDuration(seconds: number): string {
  if (!isAmount(seconds)) return NO_VALUE;

  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total / 60) % 60;
  const rest = twoDigits(total % 60);

  return hours > 0 ? `${hours}:${twoDigits(minutes)}:${rest}` : `${minutes}:${rest}`;
}

export function formatDate(
  date: Date,
  { locale, timeZone }: Localized & { readonly timeZone?: string },
): string {
  if (Number.isNaN(date.getTime())) return NO_VALUE;

  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(timeZone === undefined ? {} : { timeZone }),
  }).format(date);
}
