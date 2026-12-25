import { connect } from 'node:net';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HealthIndicatorService } from '@nestjs/terminus';
import type { Env } from '../config/env.js';

/** Resolves once something accepts a TCP connection at that address. */
function reach(url: URL, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const socket = connect({
      // An IPv6 host comes in brackets in a URL.
      host: url.hostname.replace(/^\[|\]$/g, ''),
      port: Number(url.port || 5432),
      signal,
    });
    socket.once('connect', () => {
      socket.destroy();
      resolve();
    });
    // A fixed message: the original one names the host.
    socket.once('error', () => reject(new Error('unreachable')));
  });
}

/**
 * Checks that Postgres accepts connections. There is no database client yet;
 * H1-02 replaces this with a query through it.
 */
@Injectable()
export class DatabaseHealthIndicator {
  constructor(
    private readonly indicators: HealthIndicatorService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  isHealthy() {
    const url = new URL(this.config.get('DATABASE_URL', { infer: true }));
    return this.indicators
      .check('database')
      .attempt(({ signal }) => reach(url, signal))
      .withTimeout('2s');
  }
}
