# TrailQuest mobile

React Native app built with Expo SDK 58 and Expo Router. See the [project README](../README.md) for the whole picture.

## Commands

```bash
pnpm install
pnpm env:init      # creates the local environment file from .env.example
pnpm android       # builds and opens the development app; or: pnpm ios
pnpm start         # only the bundler, when the app is already installed
pnpm verify        # types, lint, format and tests
pnpm contract:generate  # API types from the backend's openapi.json
pnpm run ci        # verify, and fails if those types are out of date
pnpm e2e           # Maestro flows on the connected device
```

The app needs a development build: Expo Go does not include its native modules. `android/` and `ios/` are generated from `app.json` and are not committed.

## Structure

```text
src/app/          Routes only
src/components/   Shared interface, from atoms to templates
src/features/     One folder per feature: domain, data, hooks, ui
src/core/         Database, network, session, configuration
.maestro/         End-to-end flows
```

`domain` is plain TypeScript, with no React, Expo or storage. ESLint enforces it.

Design, tests and decisions are in [`docs/`](docs/README.md), in Spanish.
