#!/usr/bin/env node
// Writes the API contract to `openapi.json`. With `--check`, fails instead when
// the committed file is not the one the code describes. It needs a build, which
// `pnpm contract:export` and `pnpm contract:check` make first.
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const file = join(import.meta.dirname, '../openapi.json');

// The configuration is validated when the module is loaded. Building the
// document connects to nothing, so these only have to be well formed.
Object.assign(process.env, {
  NODE_ENV: 'test',
  DATABASE_URL: 'postgresql://contract@127.0.0.1:1/contract',
  SUPABASE_URL: 'http://127.0.0.1:1',
});

const { NestFactory } = await import('@nestjs/core');
const { AppModule } = await import('../dist/app.module.js');
const { configureApp } = await import('../dist/configure-app.js');
const { buildContract } = await import('../dist/contract/openapi.js');

const app = await NestFactory.create(AppModule, { logger: ['error'] });
await configureApp(app);
const contract = `${JSON.stringify(buildContract(app), null, 2)}\n`;
await app.close();

if (!process.argv.includes('--check')) {
  await writeFile(file, contract);
} else if ((await readFile(file, 'utf8').catch(() => '')) !== contract) {
  process.stderr.write(
    'openapi.json is out of date. Run `pnpm contract:export` here and\n' +
      '`pnpm contract:generate` in the app, and commit both files.\n',
  );
  process.exitCode = 1;
}
