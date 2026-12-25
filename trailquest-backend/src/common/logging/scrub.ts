/**
 * Second line of defence behind the field allowlist: removes what looks like a
 * credential, an email or a coordinate from free text.
 */
const PATTERNS: readonly (readonly [RegExp, string])[] = [
  // Credentials inside a connection string.
  [/(:\/\/)[^\s/@]{1,256}@/g, '$1[redacted]@'],
  [/\bBearer\s+[^\s"',]+/gi, 'Bearer [redacted]'],
  // JSON Web Tokens and Mapbox tokens.
  [/(?:\b[ps]k\.)?eyJ[\w-]{6,}(?:\.[\w-]*)*/g, '[redacted]'],
  [/\bsb_(?:secret|publishable)_[\w-]+/g, '[redacted]'],
  [
    /[\w.%+-]{1,64}(?:@|%40)[A-Za-z0-9.-]{1,255}\.[A-Za-z]{2,24}/g,
    '[redacted]',
  ],
  // Three or more decimals locate a person within about a hundred metres.
  [/-?\b\d{1,3}\.\d{3,}/g, '[redacted]'],
];

export function scrub(text: string): string {
  return PATTERNS.reduce(
    (result, [pattern, replacement]) => result.replace(pattern, replacement),
    text,
  );
}
