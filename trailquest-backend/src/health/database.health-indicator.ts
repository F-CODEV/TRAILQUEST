import { Injectable } from '@nestjs/common';
import { HealthIndicatorService } from '@nestjs/terminus';
import { Database } from '../database/database.js';

/** Checks that Postgres answers a query. */
@Injectable()
export class DatabaseHealthIndicator {
  constructor(
    private readonly indicators: HealthIndicatorService,
    private readonly database: Database,
  ) {}

  isHealthy() {
    return this.indicators
      .check('database')
      .attempt(async () => {
        try {
          await this.database.ping();
        } catch {
          // A fixed message: the original one names the host or the query.
          throw new Error('unreachable');
        }
      })
      .withTimeout('2s');
  }
}
