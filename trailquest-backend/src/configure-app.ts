import { NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';
import { sendProblem } from './common/errors/problem.filter.js';
import { requestContext } from './common/http/request-context.js';
import type { Env } from './config/env.js';
import { limitBodies } from './security/body-limits.js';
import { limitByAddress, RateLimiter } from './security/rate-limiter.js';

/** Setup shared by `main.ts` and the HTTP tests. Initialises the application. */
export async function configureApp(app: NestExpressApplication): Promise<void> {
  const config = app.get<ConfigService<Env, true>>(ConfigService);
  // First, so that every response carries them. No call enables CORS: the
  // native app does not need it, so no web page may read an answer.
  app.useSecurityHeaders();
  // The caller's address is read from a forwarded header only when it was
  // written by one of these.
  app.set('trust proxy', config.get('TRUST_PROXY', { infer: true }));
  // Registered before the body parser, so that its errors have a request ID.
  app.use(requestContext);
  // Also before the body parser: a refused request costs no parsing.
  app.use(limitByAddress(app.get(RateLimiter)));
  limitBodies(app, config);
  app.setGlobalPrefix('api/v1');
  await app.init();

  // Nest answers 404 and errors only under the prefix. Anything else would get
  // Express's HTML page, with the stack outside production.
  app.use((_request: Request, response: Response) => {
    sendProblem(response, new NotFoundException());
  });
  app.use(
    (
      error: unknown,
      _request: Request,
      response: Response,
      // Express recognises an error handler by its four parameters.
      _next: NextFunction,
    ) => {
      sendProblem(response, error);
    },
  );
}
