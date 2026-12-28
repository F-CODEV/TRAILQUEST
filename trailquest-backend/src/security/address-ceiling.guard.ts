import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import {
  InjectThrottlerOptions,
  InjectThrottlerStorage,
  ThrottlerGuard,
  type ThrottlerModuleOptions,
  type ThrottlerRequest,
  ThrottlerStorage,
} from '@nestjs/throttler';
import type { Env } from '../config/env.js';

/**
 * Caps every request of an address. It runs before the authentication guard,
 * which answers a refused token without letting the next guards count it.
 */
@Injectable()
export class AddressCeilingGuard extends ThrottlerGuard {
  constructor(
    @InjectThrottlerOptions() options: ThrottlerModuleOptions,
    @InjectThrottlerStorage() storage: ThrottlerStorage,
    reflector: Reflector,
    private readonly config: ConfigService<Env, true>,
  ) {
    super(options, storage, reflector);
  }

  protected override handleRequest(request: ThrottlerRequest) {
    return super.handleRequest({
      ...request,
      limit: this.config.get('RATE_LIMIT_IP_CEILING', { infer: true }),
      // Apart from the count of the requests without a user.
      generateKey: (_context, tracker) => `all:${tracker}`,
    });
  }
}
