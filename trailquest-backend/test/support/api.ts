/** The whole API, pointed at a given Supabase. */
import type { INestApplication, Type } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import type { App } from 'supertest/types.js';
import { JsonLogger } from '../../src/common/logging/json-logger.js';
import { LOCAL_DATABASE_URL } from './local-database.js';

export async function startApi({
  supabaseUrl,
  controllers = [],
  lines = [],
  env = {},
}: {
  supabaseUrl: string;
  controllers?: Type[];
  /** Receives the log lines. */
  lines?: string[];
  /** Other variables of the configuration. */
  env?: Record<string, string>;
}): Promise<INestApplication<App>> {
  vi.stubEnv('NODE_ENV', 'test');
  vi.stubEnv('DATABASE_URL', LOCAL_DATABASE_URL);
  vi.stubEnv('SUPABASE_URL', supabaseUrl);
  for (const [name, value] of Object.entries(env)) {
    vi.stubEnv(name, value);
  }
  // The configuration is validated when the module is loaded, so load it again.
  vi.resetModules();
  // The setup too: it asks the app for providers by their class, which has to
  // be the one that this `AppModule` registers.
  const { AppModule } = await import('../../src/app.module.js');
  const { configureApp } = await import('../../src/configure-app.js');

  const module = await Test.createTestingModule({
    imports: [AppModule],
    controllers,
  })
    .setLogger(new JsonLogger((line) => lines.push(line)))
    .compile();
  const app = module.createNestApplication<NestExpressApplication>();
  await configureApp(app);
  return app;
}
