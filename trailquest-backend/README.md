# TrailQuest backend

NestJS 12 API on PostgreSQL with PostGIS, using Supabase for authentication, database and storage. See the [project README](../README.md) for the whole picture.

## Commands

You need Node 24, pnpm and Docker.

```bash
pnpm install
pnpm env:init          # creates the local environment file from .env.example
pnpm supabase start    # local Postgres and Auth; the first run downloads images
pnpm start:dev         # API with reload
pnpm verify            # types, lint, format and unit tests; no Docker needed
pnpm supabase test db  # pgTAP tests of the policies
pnpm test:e2e          # builds, then tests the API against the local Supabase
pnpm contract:export   # writes openapi.json from the code
pnpm contract:check    # fails if openapi.json is out of date
pnpm run ci            # all of the above; resets the local database, then stops it
```

## Database

The migrations in [`supabase/migrations`](supabase/migrations) are the only thing that changes the schema; `pnpm supabase db reset` rebuilds it from them. [`src/database/schema.ts`](src/database/schema.ts) describes the same tables for Drizzle, and a test fails if they differ.

Queries go through `Database.asUser(claims, work)`, which runs them in a transaction with the `authenticated` role and the user's claims, so row level security applies even if a filter is missing. Only `src/database/` opens connections; lint enforces it.

## Configuration

The API reads the environment (and the local environment file) once, validates it and refuses to start if a variable is missing or wrong, naming it without printing its value.

| Variable                       | Value                                                 | Required             |
| ------------------------------ | ----------------------------------------------------- | -------------------- |
| `NODE_ENV`                     | `development`, `test` or `production`                 | yes                  |
| `PORT`                         | 1 to 65535                                            | no, 3000 if unset    |
| `DATABASE_URL`                 | `postgresql://` connection string                     | yes                  |
| `SUPABASE_URL`                 | `https://` address of the Supabase API                | yes                  |
| `RATE_LIMIT_WINDOW_SECONDS`    | 1 to 3600                                             | no, 60 if unset      |
| `RATE_LIMIT_PER_USER`          | Requests per window of a signed-in user               | no, 300 if unset     |
| `RATE_LIMIT_PER_IP`            | Requests per window of an address without a user      | no, 120 if unset     |
| `RATE_LIMIT_IP_CEILING`        | Requests per window of an address, all of them        | no, 1200 if unset    |
| `BODY_LIMIT_BYTES`             | 1024 to 10485760                                      | no, 102400 if unset  |
| `POINT_BATCH_BODY_LIMIT_BYTES` | 1024 to 10485760, for batches of points               | no, 1048576 if unset |
| `TRUST_PROXY`                  | Proxy hops (0 to 10), or their addresses and networks | no, 0 if unset       |

`SUPABASE_URL` may use `http://` for `localhost`, `127.0.0.1` or `[::1]` only: it is where the keys that verify tokens come from.

The rest of the code asks `ConfigService<Env, true>`; lint forbids `process.env`.

## HTTP

Every route lives under `/api/v1` and needs `Authorization: Bearer <access token of Supabase>`, except the two health routes. A missing or invalid token gets 401; 503 means the signing keys cannot be downloaded.

| Route                      | Answers                                                                                    |
| -------------------------- | ------------------------------------------------------------------------------------------ |
| `GET /api/v1/health`       | 200 while the process is alive                                                             |
| `GET /api/v1/health/ready` | 200 when the database answers a query; 503 if not, and while shutting down                 |
| `GET /api/v1/users/me`     | The caller's `id`, `displayName`, `locale` (`es`, `en`) and `units` (`metric`, `imperial`) |
| `PATCH /api/v1/users/me`   | Changes any of the last three and answers the profile                                      |

A caller out of requests gets 429 (`TOO_MANY_REQUESTS`) with `Retry-After` in seconds; a body over its limit gets 413 (`PAYLOAD_TOO_LARGE`). Every answer carries security headers. CORS is off: the native app does not need it. Behind a proxy, set `TRUST_PROXY`, or every caller shares the proxy's limits.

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

## Contract

[`openapi.json`](openapi.json) is generated from the Zod schemas and `@Endpoint` descriptions of the routes; the app generates its types from it. Never edit it. After changing a route or a schema, run `pnpm contract:export` here and `pnpm contract:generate` in the app, and commit both files. Outside production, the API serves interactive documentation at `/api/v1/docs` (JSON at `/api/v1/docs-json`), without authentication.

## Logs

One JSON object per line. Only allowed fields are written ([`log-entry.ts`](src/common/logging/log-entry.ts)): anything else in a logged object is dropped, error messages are left out and free text is scrubbed of emails, tokens and coordinates.

## Structure

```text
src/config/                         Environment schema
src/auth/                           Global guard: verification of Supabase tokens
src/security/                       Rate limits (@nestjs/throttler) and body sizes
src/common/                         Errors, logs and request context
src/database/                       Connection, Drizzle schema, queries as a user
src/health/                         Liveness and readiness
src/modules/<name>/domain/          Rules in plain TypeScript
src/modules/<name>/application/     Use cases
src/modules/<name>/infrastructure/  Database, queues, external services
src/modules/<name>/http/            Controllers and Zod schemas
```

`domain` does not import NestJS, Drizzle or any other layer. Lint enforces it. The project is ESM, so relative imports end in `.js`.

Design, tests and decisions are in [`docs/`](docs/README.md), in Spanish.
