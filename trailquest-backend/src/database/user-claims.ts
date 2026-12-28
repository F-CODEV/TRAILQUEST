import { z } from 'zod';

/**
 * The claims of a verified access token. `sub` is what `auth.uid()` returns;
 * the rest reach the database as they are.
 */
export const userClaimsSchema = z.looseObject({ sub: z.uuid() });

export type UserClaims = z.infer<typeof userClaimsSchema>;
