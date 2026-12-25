# TrailQuest backend

NestJS 12 API on PostgreSQL with PostGIS, using Supabase for authentication, database and storage. See the [project README](../README.md) for the whole picture.

## Commands

```bash
pnpm install
pnpm env:init      # creates the local environment file from .env.example
pnpm start:dev     # API with reload
pnpm verify        # types, lint, format and tests
pnpm test:e2e      # HTTP tests
```

## Structure

```text
src/modules/<name>/domain/          Rules in plain TypeScript
src/modules/<name>/application/     Use cases
src/modules/<name>/infrastructure/  Database, queues, external services
src/modules/<name>/presentation/    Controllers and Zod schemas
```

`domain` does not import NestJS, Drizzle or any other layer. Lint enforces it. The project is ESM, so relative imports end in `.js`.

Design, tests and decisions are in [`docs/`](docs/README.md), in Spanish.
