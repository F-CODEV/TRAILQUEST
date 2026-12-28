/** The key cache, against a key set that the test controls. */
import { once } from 'node:events';
import { createServer } from 'node:http';
import { Controller, Get, type INestApplication } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { z } from 'zod';
import { problemSchema } from '../src/common/errors/problem.js';
import type { UserClaims } from '../src/database/user-claims.js';
import { startApi } from './support/api.js';
import { es256Token, signingKey } from './support/tokens.js';

@Controller('probe')
class WhoController {
  @Get()
  get(@CurrentUser() user: UserClaims) {
    return { sub: user.sub };
  }
}

type Key = ReturnType<typeof signingKey>;

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const sub = '9b2f8d3e-6a4c-4f1b-9e57-0c2a1d8b5f43';

/** Moves the fake clock forward. */
const later = (milliseconds: number) =>
  vi.setSystemTime(Date.now() + milliseconds);

/** Publishes the keys it is given, or fails. Counts the downloads. */
async function startKeySet() {
  const state = { keys: new Array<Key>(), down: false, downloads: 0 };
  const server = createServer((_request, response) => {
    state.downloads += 1;
    response.writeHead(state.down ? 500 : 200, {
      'content-type': 'application/json',
      connection: 'close',
    });
    response.end(JSON.stringify({ keys: state.keys.map(({ jwk }) => jwk) }));
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = z.object({ port: z.number() }).parse(server.address());

  return {
    state,
    url: `http://127.0.0.1:${port}`,
    async close() {
      const closed = once(server, 'close');
      server.close();
      await closed;
    },
  };
}

describe('Signing key rotation', () => {
  const lines: string[] = [];
  let keySet: Awaited<ReturnType<typeof startKeySet>>;
  let app: INestApplication<App>;

  const tokenOf = (key: Key) => {
    const now = Math.floor(Date.now() / 1000);
    return es256Token(
      { kid: key.kid },
      {
        iss: `${keySet.url}/auth/v1`,
        aud: 'authenticated',
        sub,
        iat: now,
        exp: now + 3600,
      },
      key.privateKey,
    );
  };
  const call = (key: Key) =>
    request(app.getHttpServer())
      .get('/api/v1/probe')
      .set('authorization', `Bearer ${tokenOf(key)}`);
  beforeEach(async () => {
    lines.length = 0;
    vi.useFakeTimers({ toFake: ['Date'] });
    keySet = await startKeySet();
    app = await startApi({
      supabaseUrl: keySet.url,
      controllers: [WhoController],
      lines,
    });
  });

  afterEach(async () => {
    vi.useRealTimers();
    await app.close();
    await keySet.close();
    vi.unstubAllEnvs();
  });

  it('downloads the keys once and keeps them', async () => {
    const key = signingKey();
    keySet.state.keys = [key];

    await call(key).expect(200, { sub });
    later(8 * MINUTE);
    await call(key).expect(200);

    expect(keySet.state.downloads).toBe(1);
  });

  it('downloads them again on a key it does not know', async () => {
    const before = signingKey();
    const after = signingKey();
    keySet.state.keys = [before];
    await call(before).expect(200);

    keySet.state.keys = [before, after];
    later(31 * SECOND);

    await call(after).expect(200, { sub });
    expect(keySet.state.downloads).toBe(2);
  });

  it('asks at most once in 30 seconds, whatever the tokens claim', async () => {
    const key = signingKey();
    keySet.state.keys = [key];
    await call(key).expect(200);

    for (let index = 0; index < 5; index += 1) {
      await call(signingKey()).expect(401);
    }
    expect(keySet.state.downloads).toBe(1);

    later(31 * SECOND);
    for (let index = 0; index < 5; index += 1) {
      await call(signingKey()).expect(401);
    }
    expect(keySet.state.downloads).toBe(2);
  });

  it('stops trusting a withdrawn key within 10 minutes', async () => {
    const withdrawn = signingKey();
    keySet.state.keys = [withdrawn];
    await call(withdrawn).expect(200);

    keySet.state.keys = [signingKey()];
    later(10 * MINUTE);

    await call(withdrawn).expect(401);
  });

  it('uses keys younger than 10 minutes while Supabase is down, and none older', async () => {
    const key = signingKey();
    keySet.state.keys = [key];
    await call(key).expect(200);
    keySet.state.down = true;

    later(9.5 * MINUTE);
    await call(key).expect(200);

    later(MINUTE);
    const response = await call(key).expect(503);
    expect(problemSchema.parse(response.body).code).toBe('SERVICE_UNAVAILABLE');
    expect(lines.join('')).toContain('Signing keys are unavailable');

    keySet.state.down = false;
    later(31 * SECOND);
    await call(key).expect(200);
  });

  it('answers 503, not 401, when it has never had the keys', async () => {
    keySet.state.down = true;

    await call(signingKey()).expect(503);
    await call(signingKey()).expect(503);

    expect(keySet.state.downloads).toBe(1);
  });
});
