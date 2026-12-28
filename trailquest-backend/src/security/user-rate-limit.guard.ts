import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { RateLimiter, tooManyRequests } from './rate-limiter.js';

/** What the authentication guard leaves on a request that it accepted. */
const signedIn = z.object({ user: z.object({ sub: z.uuid() }) });

/** Limits signed-in requests by user. It runs after the authentication guard. */
@Injectable()
export class UserRateLimitGuard implements CanActivate {
  constructor(private readonly limiter: RateLimiter) {}

  canActivate(context: ExecutionContext): boolean {
    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    const accepted = signedIn.safeParse(request);
    // A public route has no user: it stays counted against the address.
    if (!accepted.success) return true;

    const wait = this.limiter.takeForUser(request, accepted.data.user.sub);
    if (wait === undefined) return true;
    throw tooManyRequests(http.getResponse<Response>(), wait);
  }
}
