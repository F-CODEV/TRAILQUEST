# Estrategia de pruebas del backend

| Nivel | Qué cubre | Herramienta | Cuándo corre |
|---|---|---|---|
| Unidad | Reglas de dominio, con prueba antes que código | Vitest | Cada PR |
| Integración | Repositorios, transacciones, PostGIS y API completa contra Postgres real | Vitest, Supertest, Supabase local | Cada PR |
| RLS | Políticas con dos usuarios y un anónimo | pgTAP (`supabase test db`) | Cada PR |
| Contrato | `openapi.json` coincide con el código y los tipos de la app con `openapi.json` | `contract:check` en cada proyecto | `pnpm run ci` ([límite actual en GitHub](../decisiones/ADR-011-zod-openapi-contract.md#implementación-h1-05)) |
| Carga | Lotes simultáneos y consultas espaciales | Se elige en H6-02 | A mano |

`pnpm test:e2e` compila antes de probar: `test/boot.e2e-spec.ts` arranca `dist/main.js` para comprobar el arranque con configuración inválida y el cierre con SIGTERM. Necesita Supabase local (`pnpm supabase start`); la caída de la base se prueba cortando un puerto intermedio, sin detenerla. `pnpm verify` no necesita Docker.

`pnpm run ci` levanta Supabase sin el panel ni el buzón, lo reconstruye desde las migraciones, corre pgTAP e integración y lo detiene aunque algo falle ([`ci-database.mjs`](../../scripts/ci-database.mjs)).

La base de datos no se simula: las reglas que importan (unicidad, bloqueo, índices, RLS) viven en ella. Sí se simulan Mapbox y las notificaciones.

## Escenarios obligatorios

| Escenario | Regla | Paso |
|---|---|---|
| El mismo lote dos veces, en serie y en paralelo | RN-05 | H3-02 |
| La misma clave con distinto contenido | RN-05 | H3-02 |
| Finalizar con huecos, reenviar y finalizar | RN-03 | H3-01 |
| Usuario B pide, modifica y borra lo de A | RN-02 | H3-07 |
| Token vencido, de otro emisor, sin firma y con otra audiencia | | H1-03 |
| Redis vacío con eventos pendientes | | H4-01 |
| Salto de posición, túnel sin señal y recorrido en coche | RN-10 | H4-04 |
| Dos canjes simultáneos de la última recompensa | RN-21 | H5-06 |

Los nombres de prueba describen el comportamiento e incluyen la regla: `RN-05: keeps the first point when a sequence is repeated`.
