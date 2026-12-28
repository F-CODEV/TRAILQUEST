# TrailQuest

A running app that keeps recording with the screen locked and no signal, syncs without losing or duplicating a point, and lets the server verify the route.

> **Status:** in development. The foundation, design and automation are in place; features are being built in the order of the [roadmap](docs/ROADMAP.md). Nothing below is claimed as finished unless its box is ticked there.

## The problem

Phones lose GPS precision, connectivity and sometimes the app itself in the middle of a run. TrailQuest treats those as normal conditions:

- **The phone is the source of truth during a run.** Every point goes to SQLite before the interface sees it.
- **Sending twice is safe.** The app creates the identifiers and each point has a sequence number, so a retry never duplicates data.
- **The server decides.** Distance, checkpoints and points are computed by the API, never accepted from the app.

## How it fits together

```mermaid
flowchart LR
  subgraph phone[Mobile app]
    gps[Location task] --> sqlite[(SQLite)] --> ui[Screens]
    sqlite --> queue[Sync queue]
  end
  queue -- idempotent batches --> api[NestJS API]
  phone -- sign-in only --> auth[Supabase Auth]
  api -- verifies tokens with JWKS --> auth
  api --> pg[(PostgreSQL + PostGIS)]
  pg -- outbox --> worker[Workers: validation, map matching, rewards]
  worker --> pg
```

| Part | Technology |
|---|---|
| [`trailquest-mobile`](trailquest-mobile) | React Native, Expo SDK 58, Expo Router, TypeScript |
| [`trailquest-backend`](trailquest-backend) | NestJS 12, Drizzle, PostgreSQL with PostGIS on Supabase |
| Tests | Jest, Testing Library, Vitest, Maestro on an Android emulator |

## Run it

You need Node 24 and pnpm. The API also needs Docker, for the local Supabase. The app also needs Android Studio or Xcode, because it uses native modules that Expo Go does not include.

```bash
cd trailquest-backend && pnpm install && pnpm env:init && pnpm supabase start && pnpm start:dev
cd trailquest-mobile  && pnpm install && pnpm env:init && pnpm android   # or: pnpm ios
```

`pnpm verify` in either project checks types, lint, format and tests. `pnpm run ci` is what GitHub runs.

## Documentation

Project documents are in Spanish.

- [What is being built](docs/PRD.md) and [in what order](docs/ROADMAP.md)
- Analysis, design, tests and decisions: [app](trailquest-mobile/docs/README.md) and [API](trailquest-backend/docs/README.md)
- [Setup guides](docs/guias/README.md)

## How it is developed

Claude Code implements one roadmap step per pull request; CI and an independent automated review check it, and the owner reviews and merges. The rules it follows are in [`CLAUDE.md`](CLAUDE.md), and the decisions, with their alternatives, in the [ADRs](trailquest-backend/docs/decisiones/README.md).
