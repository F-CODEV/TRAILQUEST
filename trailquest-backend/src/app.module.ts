import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { AuthModule } from './auth/auth.module.js';
import { ProblemFilter } from './common/errors/problem.filter.js';
import { ValidationFailedException } from './common/errors/validation-failed.exception.js';
import { validateEnv } from './config/env.js';
import { HealthModule } from './health/health.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { AddressCeilingModule } from './security/address-ceiling.module.js';
import { SecurityModule } from './security/security.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
      // Only validated values are served: nothing falls back to the raw ones.
      skipProcessEnv: true,
    }),
    // Before AuthModule: it counts the requests with a refused token too.
    AddressCeilingModule,
    AuthModule,
    // After AuthModule: its guard needs the user that the other one finds.
    SecurityModule,
    HealthModule,
    UsersModule,
  ],
  providers: [
    { provide: APP_FILTER, useClass: ProblemFilter },
    {
      provide: APP_PIPE,
      useValue: new StandardSchemaValidationPipe({
        exceptionFactory: (issues) => new ValidationFailedException(issues),
      }),
    },
  ],
})
export class AppModule {}
