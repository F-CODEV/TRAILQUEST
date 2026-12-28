import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { DatabaseModule } from '../database/database.module.js';
import { DatabaseHealthIndicator } from './database.health-indicator.js';
import { HealthController } from './health.controller.js';

@Module({
  imports: [
    DatabaseModule,
    // On SIGTERM readiness answers 503 for this long before the API closes.
    TerminusModule.forRoot({ gracefulShutdownTimeoutMs: 1000 }),
  ],
  controllers: [HealthController],
  providers: [DatabaseHealthIndicator],
})
export class HealthModule {}
