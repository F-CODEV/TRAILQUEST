/**
 * Checked by `pnpm typecheck`, not run by Jest. If the route types are not
 * generated, `Href` accepts any string, the expected errors disappear and the
 * check fails.
 */
import type { Href } from 'expo-router';

export const existing: readonly Href[] = [
  '/',
  '/activity',
  '/challenges',
  '/teams',
  '/profile',
  '/challenges/4f9c2a1e-8b7d-4c3a-9e2f-1a6b5c4d3e2f',
];

// @ts-expect-error -- A link to a route that does not exist must not compile.
export const missing: Href = '/nowhere';
