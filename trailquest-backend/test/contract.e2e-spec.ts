/** The OpenAPI contract: what it documents and where it is served. */
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { z } from 'zod';
import { startApi } from './support/api.js';

// Nothing here signs a token, so no Supabase has to answer.
const supabaseUrl = 'http://127.0.0.1:54321';

const responseSchema = z.looseObject({
  content: z
    .record(
      z.string(),
      z.looseObject({
        schema: z.looseObject({ $ref: z.string().optional() }),
      }),
    )
    .optional(),
});

// Parsing fails for an operation without an identifier or a summary.
const operationSchema = z.looseObject({
  operationId: z.string().min(1),
  summary: z.string().min(1),
  security: z.array(z.record(z.string(), z.array(z.string()))).optional(),
  requestBody: z.unknown().optional(),
  responses: z.record(z.string(), responseSchema),
});

const documentSchema = z.looseObject({
  paths: z.record(
    z.string(),
    z.partialRecord(
      z.enum(['get', 'post', 'put', 'patch', 'delete']),
      operationSchema,
    ),
  ),
});

describe('API contract', () => {
  let app: INestApplication<App>;

  const http = () => request(app.getHttpServer());

  const operations = async () => {
    const response = await http().get('/api/v1/docs-json').expect(200);
    const { paths } = documentSchema.parse(response.body);
    return Object.entries(paths).flatMap(([path, methods]) =>
      (['get', 'post', 'put', 'patch', 'delete'] as const).flatMap((method) => {
        const operation = methods[method];
        return operation ? [{ path, method, ...operation }] : [];
      }),
    );
  };

  beforeAll(async () => {
    app = await startApi({ supabaseUrl });
  });

  afterAll(async () => {
    await app.close();
    vi.unstubAllEnvs();
  });

  it('serves the interactive documentation outside production', async () => {
    const page = await http().get('/api/v1/docs').expect(200);
    const scripts = [...page.text.matchAll(/<script src="([^"]+)"/g)];

    expect(scripts.length).toBeGreaterThan(0);
    // Without its scripts the page would load and stay blank.
    for (const [, source = ''] of scripts) {
      const { pathname } = new URL(source, 'http://api/api/v1/docs');
      await http().get(pathname).expect(200);
    }
  });

  it('identifies every operation, each with its own name', async () => {
    const ids = (await operations()).map((operation) => operation.operationId);

    expect(ids).toContain('getOwnProfile');
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('answers every success with a named schema', async () => {
    const unnamed = (await operations()).filter(
      ({ responses }) =>
        !responses['200']?.content?.['application/json']?.schema.$ref,
    );

    expect(unnamed.map((operation) => operation.operationId)).toEqual([]);
  });

  it('lists the errors that each operation can answer', async () => {
    const missing = (await operations()).flatMap(
      ({ operationId, security, requestBody, responses }) =>
        [
          '429',
          '500',
          // The token is missing or refused, or its keys cannot be downloaded.
          ...(security ? ['401', '503'] : []),
          // The body cannot be read or is not valid.
          ...(requestBody ? ['400', '413', '415'] : []),
        ]
          .filter((status) => !(status in responses))
          .map((status) => `${operationId} ${status}`),
    );

    expect(missing).toEqual([]);
  });

  it('describes every error as a problem', async () => {
    const errors = (await operations()).flatMap(({ responses }) =>
      Object.entries(responses)
        .filter(([status]) => Number(status) >= 400)
        .map(([, response]) => response.content),
    );

    expect(errors.length).toBeGreaterThan(0);
    for (const content of errors) {
      expect(content).toEqual({
        'application/problem+json': {
          schema: { $ref: '#/components/schemas/Problem' },
        },
      });
    }
  });

  it('asks for a token exactly where the contract says so', async () => {
    const wrong: string[] = [];
    for (const { method, path, operationId, security } of await operations()) {
      const { status } = await http()[method](path);
      if ((status === 401) !== (security !== undefined))
        wrong.push(operationId);
    }

    expect(wrong).toEqual([]);
  });

  it('serves no documentation in production', async () => {
    const production = await startApi({
      supabaseUrl,
      env: { NODE_ENV: 'production' },
    });

    for (const path of ['/docs', '/docs-json', '/docs-yaml']) {
      await request(production.getHttpServer())
        .get(`/api/v1${path}`)
        .expect(404);
    }
    await production.close();
  });
});
