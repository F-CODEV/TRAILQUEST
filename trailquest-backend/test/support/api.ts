/** The whole API, pointed at a given Supabase. */
import type { INestApplication, Type } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { App } from 'supertest/types.js';
import { JsonLogger } from '../../src/common/logging/json-logger.js';
import { configureApp } from '../../src/configure-app.js';
import { LOCAL_DATABASE_URL } from './local-database.js';

export async function startApi({
  supabaseUrl,
  controllers = [],
  lines = [],
}: {
  supabaseUrl: string;
  controllers?: Type[];
  /** Receives the log lines. */
  lines?: string[];
}): Promise<INestApplication<App>> {
  vi.stubEnv('NODE_ENV', 'test');
  vi.stubEnv('DATABASE_URL', LOCAL_DATABASE_URL);
  vi.stubEnv('SUPABASE_URL', supabaseUrl);
  // The configuration is validated when the module is loaded, so load it again.
  vi.resetModules();
  const { AppModule } = await import('../../src/app.module.js');

  const module = await Test.createTestingModule({
    imports: [AppModule],
    controllers,
  })
    .setLogger(new JsonLogger((line) => lines.push(line)))
    .compile();
  const app = module.createNestApplication<INestApplication<App>>();
  await configureApp(app);
  return app;
}
