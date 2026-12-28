/** How many requests each caller may make, with real tokens. */
import { Controller, Get, type INestApplication } from '@nestjs/common';
import { Client } from 'pg';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { problemSchema } from '../src/common/errors/problem.js';
import { startApi } from './support/api.js';
import { LOCAL_DATABASE_URL } from './support/local-database.js';
import {
  type Account,
  LOCAL_SUPABASE_URL,
  signUp,
} from './support/local-supabase.js';

@Controller('probe')
class SignedInController {
  @Get()
  get() {
    return { reached: true };
  }
}

const SIGNED_IN = '/api/v1/probe';
const PUBLIC = '/api/v1/health';

function expectLimited(response: request.Response) {
  expect(response.status).toBe(429);
  expect(response.type).toBe('application/problem+json');
  expect(problemSchema.parse(response.body).code).toBe('TOO_MANY_REQUESTS');
  expect(response.headers['x-content-type-options']).toBe('nosniff');
  const retryAfter = Number(response.headers['retry-after']);
  expect(Number.isInteger(retryAfter)).toBe(true);
  expect(retryAfter).toBeGreaterThanOrEqual(1);
  expect(retryAfter).toBeLessThanOrEqual(60);
}

describe('Rate limiting', () => {
  const owner = new Client({ connectionString: LOCAL_DATABASE_URL });
  const accounts: Account[] = [];
  let app: INestApplication<App>;
  let ana: Account;
  let bruno: Account;

  /** A new API, so that every count starts at zero. */
  const start = async (env: Record<string, string>) => {
    app = await startApi({
      supabaseUrl: LOCAL_SUPABASE_URL,
      controllers: [SignedInController],
      env,
    });
  };
  const get = (path: string) => request(app.getHttpServer()).get(path);
  const getAs = ({ token }: Account) =>
    get(SIGNED_IN).set('authorization', `Bearer ${token}`);
  const getFrom = (address: string) =>
    get(PUBLIC).set('x-forwarded-for', address);
  const getForged = () =>
    get(SIGNED_IN).set('authorization', 'Bearer not-a-token');

  beforeAll(async () => {
    await owner.connect();
    ana = await signUp();
    bruno = await signUp();
    accounts.push(ana, bruno);
  });

  afterEach(async () => {
    await app.close();
    vi.unstubAllEnvs();
  });

  afterAll(async () => {
    await owner.query('delete from auth.users where id = any ($1)', [
      accounts.map(({ id }) => id),
    ]);
    await owner.end();
  });

  it('limits each signed-in user apart from the others', async () => {
    await start({ RATE_LIMIT_PER_USER: '3', RATE_LIMIT_PER_IP: '100' });

    for (let attempt = 0; attempt < 3; attempt += 1) {
      await getAs(ana).expect(200);
    }

    expectLimited(await getAs(ana));
    await getAs(bruno).expect(200);
  });

  it('does not charge signed-in requests to the address', async () => {
    await start({ RATE_LIMIT_PER_USER: '100', RATE_LIMIT_PER_IP: '2' });

    for (let attempt = 0; attempt < 5; attempt += 1) {
      await getAs(ana).expect(200);
    }

    await get(PUBLIC).expect(200);
    await get(PUBLIC).expect(200);
    expectLimited(await get(PUBLIC));
  });

  it('caps all the requests of one address, signed in or not', async () => {
    await start({ RATE_LIMIT_IP_CEILING: '3' });

    await getAs(ana).expect(200);
    await getAs(bruno).expect(200);
    await get(PUBLIC).expect(200);

    expectLimited(await getAs(ana));
  });

  it('limits by address the requests with a token that is refused', async () => {
    await start({ RATE_LIMIT_IP_CEILING: '2' });

    await getForged().expect(401);
    await getForged().expect(401);

    expectLimited(await getForged());
  });

  it('counts the requests of a caller across routes', async () => {
    await start({ RATE_LIMIT_PER_IP: '2' });

    await get(PUBLIC).expect(200);
    await get(`${PUBLIC}/ready`).expect(200);

    expectLimited(await get(PUBLIC));
  });

  it('ignores a forwarded address when it trusts no proxy', async () => {
    await start({ RATE_LIMIT_PER_IP: '2' });

    await getFrom('203.0.113.1').expect(200);
    await getFrom('203.0.113.2').expect(200);

    expectLimited(await getFrom('203.0.113.3'));
  });

  it('takes the address from a proxy that it trusts', async () => {
    await start({ RATE_LIMIT_PER_IP: '2', TRUST_PROXY: 'loopback' });

    await getFrom('203.0.113.1').expect(200);
    await getFrom('203.0.113.1').expect(200);

    expectLimited(await getFrom('203.0.113.1'));
    await getFrom('203.0.113.2').expect(200);
  });

  it('counts an IPv6 network of 64 bits as one address', async () => {
    await start({ RATE_LIMIT_PER_IP: '2', TRUST_PROXY: 'loopback' });

    await getFrom('2001:db8:1:2::1').expect(200);
    await getFrom('2001:db8:1:2:aaaa:bbbb:cccc:dddd').expect(200);

    expectLimited(await getFrom('2001:db8:1:2::9'));
    await getFrom('2001:db8:1:3::1').expect(200);
  });
});
