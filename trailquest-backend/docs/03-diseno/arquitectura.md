# Arquitectura del backend

## Contexto

```mermaid
flowchart LR
  app[App móvil] -- "inicia sesión" --> auth[Supabase Auth]
  app -- "HTTPS + JWT" --> api[API NestJS]
  api -- "claves públicas JWKS" --> auth
  api --> db[(Postgres + PostGIS)]
  api -- "publica desde la outbox" --> redis[(Redis)]
  redis --> worker[Worker BullMQ]
  worker --> db
  worker --> mapbox[Mapbox Map Matching]
```

La app no lee ni escribe tablas de Supabase: solo usa Auth. La Data API del proyecto queda desactivada, así que la única puerta a los datos es esta API.

## Capas de un módulo

```mermaid
flowchart TB
  http[http: controladores y esquemas Zod] --> application[application: casos de uso]
  application --> domain[domain: reglas puras]
  infrastructure[infrastructure: repositorios Drizzle y clientes externos] --> application
  infrastructure --> domain
```

- `application` define los puertos (interfaces) que necesita e `infrastructure` los implementa.
- `domain` no importa Nest, Drizzle ni nada externo. Lo verifica el linter.
- Un módulo sin reglas propias, como `health`, puede ser un controlador y un servicio.

## Módulos

| Módulo | Responsabilidad | Aparece en |
|---|---|---|
| `users` | Perfil y preferencias | H1-03 |
| `activities` | Ciclo de vida e historial | H3-01 |
| `location` | Recepción de lotes de puntos | H3-02 |
| `routes` | Rutas y búsqueda por cercanía | H4-02 |
| `geospatial` | Validación, checkpoints y Map Matching | H4-04 |
| `challenges`, `teams`, `leaderboard` | Competencia | H5-01 |
| `rewards` | Transacciones y canjes | H5-06 |
| `notifications` | Avisos | H5-09 |

Un módulo usa a otro por su servicio público o por eventos, nunca por sus tablas.

## Proceso asíncrono

Finalizar una actividad guarda el cambio y un registro en `outbox_events` **en la misma transacción**. Un publicador pasa esos registros a BullMQ. Si Redis se cae o se vacía, los eventos siguen en Postgres. Los trabajos pueden llegar más de una vez, por eso todos son idempotentes.

En desarrollo y en la demo, el worker corre dentro del proceso de la API; se separa cambiando una variable, porque comparten código pero no estado en memoria.
