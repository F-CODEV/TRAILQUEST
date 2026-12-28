import { z } from 'zod';

/**
 * The claims of a verified access token. `sub` is what `auth.uid()` returns;
 * the rest reach the database as they are.
 *
 * Except `user_metadata`: each user writes their own, so nothing may decide
 * anything by it. It is removed here, before the application or a policy can.
 */
export const userClaimsSchema = z
  .looseObject({ sub: z.uuid() })
  .transform(({ user_metadata: _userMetadata, ...claims }) => claims);

export type UserClaims = z.infer<typeof userClaimsSchema>;
