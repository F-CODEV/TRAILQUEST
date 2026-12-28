/** Runs the built API as a process: `pnpm test:e2e` builds it first. */
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { z } from 'zod';

const main = join(import.meta.dirname, '../dist/main.js');
const complete = {
  NODE_ENV: 'test',
  DATABASE_URL: 'postgresql://postgres:postgres@127.0.0.1:1/postgres',
  SUPABASE_URL: 'http://127.0.0.1:54321',
};

// An empty directory, so that no local environment file fills the gaps.
let directory: string;

beforeAll(async () => {
  directory = await mkdtemp(join(tmpdir(), 'trailquest-'));
});

afterAll(async () => {
  await rm(directory, { recursive: true });
});

function start(env: Record<string, string>) {
  const child = spawn(process.execPath, [main], { cwd: directory, env });
  let output = '';
  const collect = (chunk: Buffer) => {
    output += chunk.toString();
  };
  child.stdout.on('data', collect);
  child.stderr.on('data', collect);
  const exited = new Promise<{
    code: number | null;
    signal: NodeJS.Signals | null;
  }>((resolve) => {
    child.once('close', (code, signal) => resolve({ code, signal }));
  });
  return { child, exited, output: () => output };
}

function parseLines(output: string) {
  return output
    .trimEnd()
    .split('\n')
    .map((line) => z.looseObject({}).parse(JSON.parse(line)));
}

async function freePort(): Promise<number> {
  const server = createServer();
  server.listen(0);
  await once(server, 'listening');
  const { port } = z.object({ port: z.number() }).parse(server.address());
  server.close();
  return port;
}

describe('Boot and shutdown', () => {
  it('does not start without a variable, and names it', async () => {
    const { DATABASE_URL: _url, ...env } = complete;
    const api = start(env);

    const { code } = await api.exited;

    expect(code).toBe(1);
    expect(api.output()).toContain('DATABASE_URL is missing');
    expect(() => parseLines(api.output())).not.toThrow();
  });

  it('does not start with an invalid value, and never shows it', async () => {
    const api = start({
      ...complete,
      DATABASE_URL: 'mysql://root:hunter2-7f3a@db.internal/app',
    });

    const { code } = await api.exited;

    expect(code).toBe(1);
    expect(api.output()).toContain('DATABASE_URL is invalid');
    expect(api.output()).not.toContain('7f3a');
  });

  it('stops being ready and then closes in order on SIGTERM', async () => {
    const port = await freePort();
    const api = start({
      ...complete,
      NODE_ENV: 'production',
      PORT: String(port),
    });
    const url = `http://127.0.0.1:${port}/api/v1/health`;
    try {
      await vi.waitFor(() => fetch(url), { timeout: 10_000, interval: 100 });
      // The built API has the guard too.
      const me = await fetch(`http://127.0.0.1:${port}/api/v1/users/me`);
      expect(me.status).toBe(401);

      api.child.kill('SIGTERM');
      await vi.waitFor(() => {
        expect(api.output()).toContain('Received termination signal SIGTERM');
      });
      // Still serving, so that the platform can see it is going away.
      const ready = await fetch(`${url}/ready`);
      expect(ready.status).toBe(503);

      const { signal } = await api.exited;
      expect(signal).toBe('SIGTERM');
      expect(api.output()).toContain('Timeout reached, shutting down now');
      expect(() => parseLines(api.output())).not.toThrow();
    } finally {
      api.child.kill('SIGKILL');
    }
  }, 20_000);
});
