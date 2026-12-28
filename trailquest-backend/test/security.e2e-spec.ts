/** Headers, CORS and the size of bodies, over HTTP. */
import { Controller, type INestApplication, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { problemSchema } from '../src/common/errors/problem.js';
import { startApi } from './support/api.js';
import { LOCAL_SUPABASE_URL } from './support/local-supabase.js';

/** Routes that exist only here: one for any body, one where batches go. */
@Public()
@Controller()
class BodyController {
  @Post('probe')
  any() {
    return { received: true };
  }

  @Post('activities/:id/points/batch')
  batch() {
    return { received: true };
  }
}

const PROBE = '/api/v1/probe';
const BATCH = '/api/v1/activities/42/points/batch';

/** A JSON body of exactly that many bytes. */
function bodyOf(bytes: number): string {
  const empty = JSON.stringify({ padding: '' });
  return JSON.stringify({ padding: 'x'.repeat(bytes - empty.length) });
}

describe('Request limits and headers', () => {
  let app: INestApplication<App>;

  const http = () => request(app.getHttpServer());
  const post = (path: string, bytes: number) =>
    http()
      .post(path)
      .set('content-type', 'application/json')
      .send(bodyOf(bytes));

  beforeAll(async () => {
    app = await startApi({
      supabaseUrl: LOCAL_SUPABASE_URL,
      controllers: [BodyController],
      env: { BODY_LIMIT_BYTES: '1024', POINT_BATCH_BODY_LIMIT_BYTES: '4096' },
    });
  });

  afterAll(async () => {
    await app.close();
    vi.unstubAllEnvs();
  });

  it('accepts a body up to the limit and refuses a larger one', async () => {
    await post(PROBE, 1024).expect(201);
    const response = await post(PROBE, 1025);

    expect(response.status).toBe(413);
    expect(response.type).toBe('application/problem+json');
    expect(problemSchema.parse(response.body).code).toBe('PAYLOAD_TOO_LARGE');
  });

  it('gives batches of points their own limit', async () => {
    await post(BATCH, 4096).expect(201);
    await post(`${BATCH}/?attempt=2`, 4096).expect(201);
    await post(BATCH, 4097).expect(413);
  });

  it('refuses a larger form too', async () => {
    await http()
      .post(PROBE)
      .type('form')
      .send(`padding=${'x'.repeat(1025)}`)
      .expect(413);
  });

  it.each(['/api/v1/health', '/api/v1/users/me', '/nowhere'])(
    'sends the security headers on %s',
    async (path) => {
      const { headers } = await http().get(path);

      expect(headers).toMatchObject({
        'x-content-type-options': 'nosniff',
        'x-frame-options': 'SAMEORIGIN',
        'referrer-policy': 'no-referrer',
        'cross-origin-resource-policy': 'same-origin',
      });
      expect(headers['content-security-policy']).toContain(
        "default-src 'self'",
      );
      expect(headers['strict-transport-security']).toContain('max-age=');
      expect(headers).not.toHaveProperty('x-powered-by');
    },
  );

  it('gives no web page of another origin permission to call it', async () => {
    const origin = 'https://elsewhere.example';

    const simple = await http()
      .get('/api/v1/health')
      .set('origin', origin)
      .expect(200);
    const preflight = await http()
      .options('/api/v1/users/me')
      .set('origin', origin)
      .set('access-control-request-method', 'PATCH')
      .set('access-control-request-headers', 'authorization');

    for (const { headers } of [simple, preflight]) {
      const granted = Object.keys(headers).filter((name) =>
        name.startsWith('access-control-'),
      );
      expect(granted).toEqual([]);
    }
  });
});
