import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';
import { Logger } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';

export const REQUEST_ID_HEADER = 'x-request-id';

const storage = new AsyncLocalStorage<{ requestId: string }>();
// Only a UUID is adopted from the caller: it cannot smuggle data into the logs.
const incomingId = z.uuid();
const matchedRoute = z.object({ path: z.string() });
const logger = new Logger('Http');

export function getRequestId(): string | undefined {
  return storage.getStore()?.requestId;
}

/** Gives every request an identifier and logs how it ended. */
export function requestContext(
  request: Request,
  response: Response,
  next: NextFunction,
): void {
  const incoming = incomingId.safeParse(request.get(REQUEST_ID_HEADER));
  const requestId = incoming.success ? incoming.data : randomUUID();
  const startedAt = performance.now();
  response.setHeader(REQUEST_ID_HEADER, requestId);

  response.once('finish', () => {
    // The route template, never the URL: paths and queries carry user data.
    const route = matchedRoute.safeParse(request.route);
    logger.log('Request completed', {
      requestId,
      method: request.method,
      ...(route.success ? { route: route.data.path } : {}),
      statusCode: response.statusCode,
      durationMs: Math.round(performance.now() - startedAt),
    });
  });

  storage.run({ requestId }, next);
}
