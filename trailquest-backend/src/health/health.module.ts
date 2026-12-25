import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { DatabaseHealthIndicator } from './database.health-indicator.js';
import { HealthController } from './health.controller.js';

@Module({
  imports: [
    // On SIGTERM readiness answers 503 for this long before the API closes.
    TerminusModule.forRoot({ gracefulShutdownTimeoutMs: 1000 }),
  ],
  controllers: [HealthController],
  providers: [DatabaseHealthIndicator],
})
export class HealthModule {}
