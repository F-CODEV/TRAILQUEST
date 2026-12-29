# Decisiones (ADR)

Un ADR explica una decisión difícil de revertir: contexto, alternativas, decisión y consecuencias. La numeración es única entre ambos proyectos. Un ADR aceptado no se reescribe: si cambia la decisión, otro lo reemplaza.

| ADR | Decisión | Dónde |
|---|---|---|
| 001 | Development builds en lugar de Expo Go | [mobile](ADR-001-expo-development-builds.md) |
| 002 | Arquitectura por funcionalidades con capas | [mobile](ADR-002-feature-oriented-architecture.md) |
| 003 | SQLite como fuente de verdad local | [mobile](ADR-003-sqlite-local-source-of-truth.md) |
| 004 | GPS en segundo plano | Se escribe en H2-01 |
| 005 | Sincronización idempotente | Se escribe en H3-02 |
| 006 | PostGIS para lo geoespacial | [backend](../../../trailquest-backend/docs/decisiones/ADR-006-postgis.md) |
| 007 | Procesamiento asíncrono con outbox | Se escribe en H4-01 |
| 008 | Map Matching | Se escribe en H4-07 |
| 009 | Supabase Auth, verificado con JWKS | [backend](../../../trailquest-backend/docs/decisiones/ADR-009-supabase-auth-jwks.md) |
| 010 | Drizzle, con migraciones SQL de Supabase | [backend](../../../trailquest-backend/docs/decisiones/ADR-010-drizzle-supabase-migrations.md) |
| 011 | Zod como fuente del contrato y cliente generado | [backend](../../../trailquest-backend/docs/decisiones/ADR-011-zod-openapi-contract.md) |
| 012 | Un repositorio con dos proyectos | [backend](../../../trailquest-backend/docs/decisiones/ADR-012-single-repository.md) |
| 013 | Atomic design | [mobile](ADR-013-atomic-design.md) |
| 014 | Textos y formatos sin librería de i18n | [mobile](ADR-014-i18n-without-library.md) |
| 015 | Sesión en almacenamiento seguro y enlaces con PKCE | [mobile](ADR-015-sesion-y-enlaces-de-correo.md) |
