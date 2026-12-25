# TrailQuest backend

NestJS 12 API on PostgreSQL with PostGIS, using Supabase for authentication, database and storage. See the [project README](../README.md) for the whole picture.

## Commands

```bash
pnpm install
pnpm env:init      # creates the local environment file from .env.example
pnpm start:dev     # API with reload
pnpm verify        # types, lint, format and unit tests
pnpm test:e2e      # builds, then tests the API over HTTP and as a process
```

## Configuration

The API reads the environment (and the local environment file) once, validates it and refuses to start if a variable is missing or wrong, naming it without printing its value.

| Variable       | Value                                    | Required          |
| -------------- | ---------------------------------------- | ----------------- |
| `NODE_ENV`     | `development`, `test` or `production`    | yes               |
| `PORT`         | 1 to 65535                               | no, 3000 if unset |
| `DATABASE_URL` | `postgresql://` connection string        | yes               |
| `SUPABASE_URL` | `http(s)://` address of the Supabase API | yes               |

The rest of the code asks `ConfigService<Env, true>`; lint forbids `process.env`.

## HTTP

Every route lives under `/api/v1`.

| Route                      | Answers                                                                       |
| -------------------------- | ----------------------------------------------------------------------------- |
| `GET /api/v1/health`       | 200 while the process is alive                                                |
| `GET /api/v1/health/ready` | 200 when the database accepts connections; 503 if not, and while shutting down |

Errors are `application/problem+json` with a stable `code` and the `requestId`, which is also in the `x-request-id` header and in every log line of that request.

```json
{
  "type": "about:blank",
  "title": "Bad Request",
  "status": 400,
  "code": "VALIDATION_FAILED",
  "requestId": "0b8f6c1e-3a2d-4b57-9f55-6f1c2d7e9a10",
  "errors": [{ "field": "latitude", "message": "Too big: expected number to be <=90" }]
}
```

## Logs

One JSON object per line. Only allowed fields are written ([`log-entry.ts`](src/common/logging/log-entry.ts)): anything else in a logged object is dropped, error messages are left out and free text is scrubbed of emails, tokens and coordinates.

## Structure

```text
src/config/                         Environment schema
src/common/                         Errors, logs and request context
src/health/                         Liveness and readiness
src/modules/<name>/domain/          Rules in plain TypeScript
src/modules/<name>/application/     Use cases
src/modules/<name>/infrastructure/  Database, queues, external services
src/modules/<name>/http/            Controllers and Zod schemas
```

`domain` does not import NestJS, Drizzle or any other layer. Lint enforces it. The project is ESM, so relative imports end in `.js`.

Design, tests and decisions are in [`docs/`](docs/README.md), in Spanish.
