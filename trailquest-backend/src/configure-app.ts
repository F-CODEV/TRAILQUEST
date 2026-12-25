import { type INestApplication, NotFoundException } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { sendProblem } from './common/errors/problem.filter.js';
import { requestContext } from './common/http/request-context.js';

/** Setup shared by `main.ts` and the HTTP tests. Initialises the application. */
export async function configureApp(app: INestApplication): Promise<void> {
  // Registered before the body parser, so that its errors have a request ID.
  app.use(requestContext);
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
