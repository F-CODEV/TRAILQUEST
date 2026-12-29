/**
 * Checked by `pnpm typecheck`, not run by Jest. If the route types are not
 * generated, `Href` accepts any string, the expected errors disappear and the
 * check fails.
 */
import type { Href } from 'expo-router';

export const existing: readonly Href[] = ['/', '/catalog'];

// @ts-expect-error -- A link to a route that does not exist must not compile.
export const missing: Href = '/nowhere';
