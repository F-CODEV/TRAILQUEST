import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NextFunction, Request, Response } from 'express';
import { sendProblem } from '../common/errors/problem.filter.js';
import type { Env } from '../config/env.js';
import { addressKey } from './address-key.js';
import { FixedWindow } from './fixed-window.js';

/** A 429 that says when to try again: the app waits that long. */
export function tooManyRequests(
  response: Response,
  retryAfterSeconds: number,
): HttpException {
  response.setHeader('retry-after', String(retryAfterSeconds));
  return new HttpException('Too Many Requests', HttpStatus.TOO_MANY_REQUESTS);
}

/**
 * The counts behind both limits. Every request is first counted against its
 * address; one that turns out to be signed in moves to its user's count, so
 * that people who share an address do not spend each other's requests.
 */
@Injectable()
export class RateLimiter {
  private readonly addresses: FixedWindow;
  private readonly users: FixedWindow;
  private readonly addressHits = new WeakMap<Request, () => void>();

  constructor(config: ConfigService<Env, true>) {
    const windowMs =
      config.get('RATE_LIMIT_WINDOW_SECONDS', { infer: true }) * 1000;
    this.addresses = new FixedWindow(
      config.get('RATE_LIMIT_PER_IP', { infer: true }),
      windowMs,
    );
    this.users = new FixedWindow(
      config.get('RATE_LIMIT_PER_USER', { infer: true }),
      windowMs,
    );
  }

  /** Answers the seconds to wait when the address has no requests left. */
  takeForAddress(request: Request): number | undefined {
    const hit = this.addresses.take(addressKey(request.ip ?? 'unknown'));
    if (!hit.allowed) return hit.retryAfterSeconds;
    this.addressHits.set(request, hit.giveBack);
    return undefined;
  }

  /** Answers the seconds to wait when the user has no requests left. */
  takeForUser(request: Request, userId: string): number | undefined {
    this.addressHits.get(request)?.();
    this.addressHits.delete(request);
    const hit = this.users.take(userId);
    return hit.allowed ? undefined : hit.retryAfterSeconds;
  }
}

/**
 * The limit by address, as a middleware: it runs before the body is read and
 * before the token is verified, so refused tokens are limited too.
 */
export function limitByAddress(limiter: RateLimiter) {
  return (request: Request, response: Response, next: NextFunction): void => {
    const wait = limiter.takeForAddress(request);
    if (wait === undefined) next();
    else sendProblem(response, tooManyRequests(response, wait));
  };
}
