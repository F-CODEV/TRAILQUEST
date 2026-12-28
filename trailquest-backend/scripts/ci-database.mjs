#!/usr/bin/env node
// The part of `pnpm run ci` that needs a database: starts the local Supabase,
// rebuilds it from the migrations, runs pgTAP and the integration tests, and
// stops it even when something fails.
import { spawnSync } from 'node:child_process';

const run = (args) =>
  spawnSync('pnpm', args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  }).status === 0;

const steps = [
  // Without the web panel and the mail inbox, which no test uses.
  ['exec', 'supabase', 'start', '--exclude', 'studio,postgres-meta,mailpit'],
  // A stack that was already running may lack the latest migrations.
  ['exec', 'supabase', 'db', 'reset'],
  ['exec', 'supabase', 'test', 'db'],
  ['run', 'test:e2e'],
];

let passed = false;
try {
  passed = steps.every(run);
} finally {
  run(['exec', 'supabase', 'stop']);
}
process.exitCode = passed ? 0 : 1;
