import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { RateLimiter } from './rate-limiter.js';
import { UserRateLimitGuard } from './user-rate-limit.guard.js';

/**
 * Global guards run in the order of their modules, and the limit by user needs
 * the user: import this module after `AuthModule`. The limit by address is a
 * middleware, mounted by `configureApp`.
 */
@Module({
  providers: [
    RateLimiter,
    { provide: APP_GUARD, useClass: UserRateLimitGuard },
  ],
})
export class SecurityModule {}
