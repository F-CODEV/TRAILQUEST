import { randomUUID } from 'node:crypto';
import { STATUS_CODES } from 'node:http';
import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import { z } from 'zod';
import { getRequestId, REQUEST_ID_HEADER } from '../http/request-context.js';
import { DomainError, type DomainErrorKind } from './domain-error.js';
import type { Problem } from './problem.js';
import { ValidationFailedException } from './validation-failed.exception.js';

const DOMAIN_STATUS: Record<DomainErrorKind, number> = {
  not_found: 404,
  conflict: 409,
  forbidden: 403,
  rule_violation: 422,
};

const STATUS_CODE: Partial<Record<number, string>> = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  413: 'PAYLOAD_TOO_LARGE',
  415: 'UNSUPPORTED_MEDIA_TYPE',
  422: 'UNPROCESSABLE_CONTENT',
  429: 'TOO_MANY_REQUESTS',
  500: 'INTERNAL_ERROR',
  503: 'SERVICE_UNAVAILABLE',
};

/** How the errors of Express middleware, such as the body parser, look. */
const middlewareError = z.object({
  status: z.int().min(400).max(499),
  expose: z.literal(true),
});

type Failure = Pick<Problem, 'status' | 'code' | 'errors'>;

function codeFor(status: number): string {
  return (
    STATUS_CODE[status] ?? (status < 500 ? 'REQUEST_FAILED' : 'INTERNAL_ERROR')
  );
}

/**
 * Turns an exception into the parts of a problem. Exception messages never
 * reach the client: they can quote the request, a query or a stack.
 */
function describe(exception: unknown): Failure {
  if (exception instanceof ValidationFailedException) {
    return {
      status: 400,
      code: 'VALIDATION_FAILED',
      errors: exception.errors,
    };
  }
  if (exception instanceof DomainError) {
    return { status: DOMAIN_STATUS[exception.kind], code: exception.code };
  }
  const status =
    exception instanceof HttpException
      ? exception.getStatus()
      : (middlewareError.safeParse(exception).data?.status ?? 500);
  return { status, code: codeFor(status) };
}

const logger = new Logger('Problem');

/** The only place that writes an error response. */
export function sendProblem(response: Response, exception: unknown): void {
  const { status, code, errors } = describe(exception);

  // 503 is an expected answer while a dependency is down or on shutdown.
  if (status >= 500 && status !== 503) {
    logger.error('Request failed', exception, { errorCode: code });
  }
  if (response.headersSent) {
    response.end();
    return;
  }

  let requestId = getRequestId();
  if (requestId === undefined) {
    requestId = randomUUID();
    response.setHeader(REQUEST_ID_HEADER, requestId);
  }
  const problem: Problem = {
    type: 'about:blank',
    title: STATUS_CODES[status] ?? 'Error',
    status,
    code,
    requestId,
    ...(errors ? { errors } : {}),
  };
  response.status(status).type('application/problem+json').json(problem);
}

@Catch()
export class ProblemFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    sendProblem(host.switchToHttp().getResponse<Response>(), exception);
  }
}
