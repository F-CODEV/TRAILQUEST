import { Controller, Get } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { HealthCheck, HealthCheckService } from '@nestjs/terminus';
import { Endpoint } from '../common/http/endpoint.js';
import { DatabaseHealthIndicator } from './database.health-indicator.js';
import {
  type Liveness,
  livenessSchema,
  type Readiness,
  readinessSchema,
} from './health.schemas.js';

// The platform asks without a token.
@Public()
@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly database: DatabaseHealthIndicator,
  ) {}

  /** Liveness: the process answers. A restart does not fix a dependency. */
  @Get()
  @Endpoint({
    id: 'getLiveness',
    summary: 'Tell whether the process answers',
    answers: livenessSchema,
    anonymous: true,
  })
  live(): Liveness {
    return { status: 'ok' };
  }

  /** Readiness: 503 while a dependency is down or the API is shutting down. */
  @Get('ready')
  // Terminus would add its own description of this route to the contract.
  @HealthCheck({ swaggerDocumentation: false })
  @Endpoint({
    id: 'getReadiness',
    summary: 'Tell whether the API can serve requests',
    answers: readinessSchema,
    anonymous: true,
    errors: { 503: 'SERVICE_UNAVAILABLE' },
  })
  async ready(): Promise<Readiness> {
    const result = await this.health.check([() => this.database.isHealthy()]);
    return readinessSchema.parse(result);
  }
}
