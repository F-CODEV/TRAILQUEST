import type { INestApplication } from '@nestjs/common';
import {
  DocumentBuilder,
  type OpenAPIObject,
  SwaggerModule,
} from '@nestjs/swagger';

/** Errors are `application/problem+json`, which the decorators cannot say. */
function useProblemContentType(document: OpenAPIObject): void {
  for (const path of Object.values(document.paths)) {
    const { get, post, put, patch, delete: remove } = path;
    for (const operation of [get, post, put, patch, remove]) {
      for (const [status, response] of Object.entries(
        operation?.responses ?? {},
      )) {
        if (Number(status) < 400 || !response || !('content' in response)) {
          continue;
        }
        const body = response.content?.['application/json'];
        if (body) response.content = { 'application/problem+json': body };
      }
    }
  }
}

/** The contract of the API: what `openapi.json` holds (ADR-011). */
export function buildContract(app: INestApplication): OpenAPIObject {
  const options = new DocumentBuilder()
    .setTitle('TrailQuest API')
    .setVersion('1')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, options);
  useProblemContentType(document);
  return document;
}

/** Interactive documentation. No guard runs for it: never in production. */
export function serveDocs(app: INestApplication): void {
  SwaggerModule.setup('docs', app, () => buildContract(app), {
    useGlobalPrefix: true,
  });
}
