import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { JsonLogger } from './common/logging/json-logger.js';
import type { Env } from './config/env.js';
import { configureApp } from './configure-app.js';

const logger = new JsonLogger();
// Node would print the whole error as text, message included.
process.on('uncaughtException', (error) => {
  // As a parameter: whatever was thrown, its text is not written.
  logger.fatal('Uncaught exception', error, 'Process');
  process.exit(1);
});

// Before `create`, so that the boot is logged in the same format.
Logger.overrideLogger(logger);
const app = await NestFactory.create<NestExpressApplication>(AppModule);
await configureApp(app);
app.enableShutdownHooks();

const config = app.get<ConfigService<Env, true>>(ConfigService);
await app.listen(config.get('PORT', { infer: true }));
