import { randomUUID } from 'node:crypto';
import {
  Body,
  Controller,
  Get,
  type INestApplication,
  Logger,
  Post,
} from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { z } from 'zod';
import { DomainError } from '../src/common/errors/domain-error.js';
import { problemSchema } from '../src/common/errors/problem.js';
import { JsonLogger } from '../src/common/logging/json-logger.js';
import { configureApp } from '../src/configure-app.js';
import { startDatabaseProxy } from './support/database-proxy.js';

const pointSchema = z.object({
  latitude: z.number().min(-90).max(90),
  email: z.email(),
});

/** Routes that exist only here, to provoke each kind of error. */
@Public()
@Controller('probe')
class ProbeController {
  private readonly logger = new Logger(ProbeController.name);

  @Post()
  create(@Body({ schema: pointSchema }) point: z.infer<typeof pointSchema>) {
    this.logger.log('Probe received', point);
    return { received: true };
  }

  @Get('unexpected')
  unexpected(): never {
    throw new Error(
      "SELECT * FROM profiles WHERE email = 'runner@example.com'",
    );
  }

  @Get('domain')
  domain(): never {
    throw new DomainError('conflict', 'PROBE_CONFLICT');
  }
}

const logSchema = z.looseObject({
  level: z.string(),
  message: z.string().optional(),
  requestId: z.string().optional(),
});

function expectProblem(
  response: request.Response,
  status: number,
  code: string,
) {
  expect(response.status).toBe(status);
  expect(response.type).toBe('application/problem+json');
  const problem = problemSchema.parse(response.body);
  expect(problem).toMatchObject({ status, code });
  expect(problem.requestId).toBe(response.headers['x-request-id']);
  return problem;
}

describe('API', () => {
  const lines: string[] = [];
  let database: Awaited<ReturnType<typeof startDatabaseProxy>>;
  let app: INestApplication<App>;

  const http = () => request(app.getHttpServer());
  const logsOf = (requestId: string) =>
    lines
      .map((line) => logSchema.parse(JSON.parse(line)))
      .filter((entry) => entry.requestId === requestId);

  beforeAll(async () => {
    // The local Supabase, behind a port that the tests can close.
    database = await startDatabaseProxy();

    vi.stubEnv('NODE_ENV', 'test');
    vi.stubEnv('DATABASE_URL', database.url);
    vi.stubEnv('SUPABASE_URL', 'http://127.0.0.1:54321');
    // Imported now: the configuration is validated when the module is loaded.
    const { AppModule } = await import('../src/app.module.js');

    const module = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [ProbeController],
    })
      .setLogger(new JsonLogger((line) => lines.push(line)))
      .compile();
    const api = module.createNestApplication<NestExpressApplication>();
    await configureApp(api);
    app = api;
  });

  afterAll(async () => {
    await app.close();
    await database.close();
    vi.unstubAllEnvs();
  });

  it.each(['/api/v1/nowhere', '/api/v1', '/nowhere', '/health', '/'])(
    'answers 404 as a problem for %s',
    async (path) => {
      expectProblem(await http().get(path), 404, 'NOT_FOUND');
    },
  );

  it('lists the fields that fail validation, without their values', async () => {
    const response = await http()
      .post('/api/v1/probe')
      .send({ latitude: 912.345678, email: 'not-an-email-7f3a' });

    const problem = expectProblem(response, 400, 'VALIDATION_FAILED');
    expect(problem.errors?.map(({ field }) => field)).toEqual([
      'latitude',
      'email',
    ]);
    expect(response.text).not.toContain('912.345678');
    expect(response.text).not.toContain('7f3a');
  });

  it.each(['/api/v1/probe', '/nowhere'])(
    'answers malformed JSON sent to %s without quoting it',
    async (path) => {
      const response = await http()
        .post(path)
        .set('content-type', 'application/json')
        .send('{"email": runner@example.com');

      expectProblem(response, 400, 'BAD_REQUEST');
      expect(response.text).not.toContain('runner');
    },
  );

  it('hides an unexpected error from the client and logs where it happened', async () => {
    const response = await http().get('/api/v1/probe/unexpected');

    const { requestId } = expectProblem(response, 500, 'INTERNAL_ERROR');
    expect(response.text).not.toContain('SELECT');
    const failure = logsOf(requestId).find(({ level }) => level === 'error');
    expect(failure).toMatchObject({
      errorCode: 'INTERNAL_ERROR',
      error: { name: 'Error' },
    });
    expect(JSON.stringify(failure)).toContain('api.e2e-spec.ts');
    expect(lines.join('')).not.toContain('SELECT');
    expect(lines.join('')).not.toContain('runner@example.com');
  });

  it('answers a domain error with its own code', async () => {
    expectProblem(
      await http().get('/api/v1/probe/domain'),
      409,
      'PROBE_CONFLICT',
    );
  });

  it('keeps the request ID in the logs written after reading the body', async () => {
    const requestId = randomUUID();

    await http()
      .post('/api/v1/probe')
      .set('x-request-id', requestId)
      .send({ latitude: 12.345678, email: 'runner@example.com' })
      .expect(201)
      .expect('x-request-id', requestId);

    expect(logsOf(requestId)).toEqual([
      expect.objectContaining({ message: 'Probe received' }),
      expect.objectContaining({
        message: 'Request completed',
        method: 'POST',
        route: '/api/v1/probe',
        statusCode: 201,
      }),
    ]);
    expect(lines.join('')).not.toContain('12.345678');
    expect(lines.join('')).not.toContain('runner@example.com');
  });

  it('replaces a request ID that is not a UUID', async () => {
    const response = await http()
      .get('/api/v1/health')
      .set('x-request-id', 'runner@example.com');

    expect(z.uuid().safeParse(response.headers['x-request-id']).success).toBe(
      true,
    );
  });

  it('is alive and ready while the database answers', async () => {
    await http().get('/api/v1/health').expect(200, { status: 'ok' });
    const ready = await http().get('/api/v1/health/ready').expect(200);

    expect(ready.body).toMatchObject({
      status: 'ok',
      details: { database: { status: 'up' } },
    });
  });

  it('stays alive but is not ready once the database is gone', async () => {
    await database.close();

    await http().get('/api/v1/health').expect(200, { status: 'ok' });
    expectProblem(
      await http().get('/api/v1/health/ready'),
      503,
      'SERVICE_UNAVAILABLE',
    );
    // The pool's dropped connection is logged, and the process goes on.
    expect(lines.join('')).toContain('Database connection error');
  });
});
