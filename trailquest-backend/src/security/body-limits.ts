import type { IncomingMessage } from 'node:http';
import type { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Env } from '../config/env.js';

/** `POST /activities/:id/points/batch`, as Express matches paths. */
const POINT_BATCH = /^\/api\/v1\/activities\/[^/?]+\/points\/batch\/?(\?|$)/i;

function isPointBatch(request: IncomingMessage): boolean {
  const [type = ''] = (request.headers['content-type'] ?? '').split(';');
  return (
    type.trim().toLowerCase() === 'application/json' &&
    POINT_BATCH.test(request.url ?? '')
  );
}

/**
 * Sets how large a body may be. With these parsers in place Nest adds none of
 * its own. Batches of points come first, with their own limit: the parsers
 * that follow leave a body that was already read.
 */
export function limitBodies(
  app: NestExpressApplication,
  config: ConfigService<Env, true>,
): void {
  const limit = config.get('BODY_LIMIT_BYTES', { infer: true });
  app.useBodyParser('json', {
    limit: config.get('POINT_BATCH_BODY_LIMIT_BYTES', { infer: true }),
    type: isPointBatch,
  });
  app.useBodyParser('json', { limit });
  app.useBodyParser('urlencoded', { limit, extended: true });
}
