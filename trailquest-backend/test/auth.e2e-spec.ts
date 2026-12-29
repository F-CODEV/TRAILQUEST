/** Who may call the API, with real tokens of the local Supabase. */
import { randomUUID } from 'node:crypto';
import { Controller, Get, type INestApplication } from '@nestjs/common';
import { Client } from 'pg';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { problemSchema } from '../src/common/errors/problem.js';
import { startApi } from './support/api.js';
import { LOCAL_DATABASE_URL } from './support/local-database.js';
import {
  type Account,
  authSettings,
  LOCAL_SUPABASE_URL,
  signUp,
} from './support/local-supabase.js';
import {
  decodeToken,
  es256Token,
  hs256Token,
  signingKey,
  unsignedToken,
} from './support/tokens.js';

/** A route that declares nothing about who may call it. */
@Controller('probe')
class UndeclaredController {
  @Get()
  get() {
    return { reached: true };
  }
}

const ME = '/api/v1/users/me';

/** A 401 that gives that reason, so that no other check can stand in. */
function expectRefused(response: request.Response, reason: string) {
  expect(response.status).toBe(401);
  expect(problemSchema.parse(response.body).code).toBe('UNAUTHORIZED');
  expect(response.headers['www-authenticate']).toContain(
    `error_description="${reason}"`,
  );
}

describe('Authentication', () => {
  const owner = new Client({ connectionString: LOCAL_DATABASE_URL });
  const lines: string[] = [];
  const accounts: Account[] = [];
  let app: INestApplication<App>;
  let ana: Account;
  let otherAudience: Account;

  const http = () => request(app.getHttpServer());
  const get = (token: string, path = ME) =>
    http().get(path).set('authorization', `Bearer ${token}`);

  beforeAll(async () => {
    await owner.connect();
    ana = await signUp();
    otherAudience = await signUp({ audience: 'another-audience' });
    accounts.push(ana, otherAudience);
    app = await startApi({
      supabaseUrl: LOCAL_SUPABASE_URL,
      controllers: [UndeclaredController],
      lines,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // With either one on, Auth answers "already registered" to a repeated sign-up,
  // and the app's promise not to reveal who has an account is broken.
  it('runs on an Auth that confirms no email or phone by itself', async () => {
    await expect(authSettings()).resolves.toEqual({
      mailer_autoconfirm: false,
      phone_autoconfirm: false,
    });
  });

  afterAll(async () => {
    await app.close();
    await owner.query('delete from auth.users where id = any ($1)', [
      accounts.map(({ id }) => id),
    ]);
    await owner.end();
    vi.unstubAllEnvs();
  });

  it('accepts a token of Supabase', async () => {
    const response = await get(ana.token).expect(200);

    expect(response.body).toMatchObject({ id: ana.id });
  });

  it.each([ME, '/api/v1/probe'])(
    'refuses %s without a token, declared public or not',
    async (path) => {
      const response = await http().get(path);

      expect(response.status).toBe(401);
      expect(response.type).toBe('application/problem+json');
      expect(response.headers['www-authenticate']).toContain('Bearer');
    },
  );

  it('opens a route that declares nothing only with a token', async () => {
    await get(ana.token, '/api/v1/probe').expect(200, { reached: true });
  });

  it.each(['/api/v1/health', '/api/v1/health/ready'])(
    'leaves %s public',
    async (path) => {
      await http().get(path).expect(200);
    },
  );

  it('refuses an expired token', async () => {
    const { exp } = decodeToken(ana.token).claims;
    vi.useFakeTimers({ toFake: ['Date'] });
    // Past the tolerance for clocks that disagree.
    vi.setSystemTime((Number(exp) + 31) * 1000);

    expectRefused(await get(ana.token), 'token expired');
  });

  it('refuses a token for another audience', async () => {
    expectRefused(await get(otherAudience.token), 'unexpected audience');
  });

  it('refuses a token of another issuer', async () => {
    // The same stack under another name: its keys verify, its issuer differs.
    const elsewhere = await startApi({
      supabaseUrl: 'http://localhost:54321',
    });
    try {
      const response = await request(elsewhere.getHttpServer())
        .get(ME)
        .set('authorization', `Bearer ${ana.token}`);

      expectRefused(response, 'unexpected issuer');
    } finally {
      await elsewhere.close();
    }
  });

  it('refuses an unsigned token, with or without something as signature', async () => {
    const { header, claims } = decodeToken(ana.token);
    const unsigned = unsignedToken(header, claims);

    expectRefused(await get(unsigned), 'malformed token');
    expectRefused(await get(`${unsigned}c2ln`), 'unsupported algorithm');
  });

  it('refuses a token signed with another key under the same ID', async () => {
    const { header, claims } = decodeToken(ana.token);
    const forged = es256Token(header, claims, signingKey().privateKey);

    expectRefused(await get(forged), 'invalid signature');
  });

  it('refuses a token signed with a shared secret', async () => {
    const { header, claims } = decodeToken(ana.token);
    const forged = hs256Token(header, claims, randomUUID());

    expectRefused(await get(forged), 'unsupported algorithm');
  });

  it('logs no token or email, accepted or refused', async () => {
    await get(ana.token);
    await get(otherAudience.token);

    const output = lines.join('');
    expect(output).toContain('/api/v1/users/me');
    expect(output).not.toContain('eyJ');
    expect(output).not.toContain('@example.com');
  });
});
