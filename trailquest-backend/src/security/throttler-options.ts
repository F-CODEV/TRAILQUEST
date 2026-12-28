import type { ConfigService } from '@nestjs/config';
import {
  normalizeIp,
  seconds,
  type ThrottlerModuleOptions,
} from '@nestjs/throttler';
import { z } from 'zod';
import type { Env } from '../config/env.js';

/** What the authentication guard leaves on a request that it accepted. */
const signedIn = z.object({ user: z.object({ sub: z.uuid() }) });
const addressed = z.object({ ip: z.string().default('unknown') });

const userOf = (request: unknown) => signedIn.safeParse(request).data?.user.sub;

/**
 * A signed-in request counts for its user, so that people who share an address
 * do not spend each other's requests. Any other one counts for its address.
 */
export function throttlerOptions(
  config: ConfigService<Env, true>,
): ThrottlerModuleOptions {
  const perUser = config.get('RATE_LIMIT_PER_USER', { infer: true });
  const perIp = config.get('RATE_LIMIT_PER_IP', { infer: true });
  const window = config.get('RATE_LIMIT_WINDOW_SECONDS', { infer: true });
  return {
    throttlers: [
      // Unnamed: a named one would send `Retry-After-<name>`.
      {
        ttl: seconds(window),
        limit: (context) =>
          userOf(context.switchToHttp().getRequest()) === undefined
            ? perIp
            : perUser,
      },
    ],
    getTracker: (request) => {
      const user = userOf(request);
      if (user !== undefined) return `user:${user}`;
      // Groups IPv6 addresses by /64, which is what one customer holds.
      return `ip:${normalizeIp(addressed.parse(request).ip)}`;
    },
    // One count per caller: by default each route would have its own.
    generateKey: (_context, tracker) => tracker,
  };
}
