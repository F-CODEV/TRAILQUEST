import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import type { z } from 'zod';
import { problemSchema } from '../errors/problem.js';

/** Error codes by status, as they are listed in the contract. */
type Errors = Partial<Record<number, string>>;

const EVERY_ROUTE: Errors = { 429: 'TOO_MANY_REQUESTS', 500: 'INTERNAL_ERROR' };

/** The token is missing or refused, or its keys cannot be downloaded. */
const BEHIND_A_TOKEN: Errors = {
  401: 'UNAUTHORIZED',
  503: 'SERVICE_UNAVAILABLE',
};

/** For a route that reads a body: it cannot be read or is not valid. */
export const BODY_ERRORS: Errors = {
  400: 'VALIDATION_FAILED, BAD_REQUEST',
  413: 'PAYLOAD_TOO_LARGE',
  415: 'UNSUPPORTED_MEDIA_TYPE',
};

/**
 * Describes a route in the contract. A route is taken to need a token, like
 * the guard does; one with `@Public()` also says `anonymous` here.
 */
export function Endpoint({
  id,
  summary,
  answers,
  anonymous = false,
  errors = {},
}: {
  /** Stable name of the operation. */
  id: string;
  summary: string;
  /** The body of a success. */
  answers: z.ZodType;
  anonymous?: boolean;
  /** What this route can answer beyond the errors of every route. */
  errors?: Errors;
}) {
  const all = {
    ...EVERY_ROUTE,
    ...(anonymous ? {} : BEHIND_A_TOKEN),
    ...errors,
  };
  return applyDecorators(
    ...(anonymous ? [] : [ApiBearerAuth()]),
    ApiOperation({ operationId: id, summary }),
    ApiResponse({ status: 200, standardSchema: answers }),
    ...Object.entries(all).map(([status, codes]) =>
      ApiResponse({
        status: Number(status),
        description: codes ?? '',
        standardSchema: problemSchema,
      }),
    ),
  );
}
