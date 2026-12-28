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

## Camino de una solicitud

```mermaid
flowchart LR
  req[Solicitud] --> headers[Cabeceras de seguridad]
  headers --> ctx[requestContext: identificador y log final]
  ctx --> body[Lector del cuerpo, con tamaño máximo]
  body --> ip[Guard: tope por IP]
  ip --> guard[Guard: token, salvo rutas públicas]
  guard --> user[Guard: límite por usuario o IP]
  user --> pipe[Pipe: esquema Zod]
  pipe --> handler[Controlador]
  handler --> res[Respuesta]
  ip -. 429 .-> problem
  body -. error .-> problem[sendProblem: problem+json]
  guard -. 401 o 503 .-> problem
  user -. 429 .-> problem
  pipe -. error .-> problem
  handler -. error .-> problem
  ctx -. ruta desconocida .-> problem
```

`src/configure-app.ts` monta lo que no puede declararse en un módulo (cabeceras de seguridad, proxy de confianza, identificador de solicitud, tamaño del cuerpo, el prefijo `/api/v1` y la respuesta para rutas fuera del prefijo) y lo usan `main.ts` y las pruebas. El filtro y el pipe globales se declaran en `AppModule`; el guard del token, en `src/auth/`, y los de los límites, en `src/security/` ([seguridad](seguridad.md#límites-contra-el-abuso)).

## Contrato con la app

```mermaid
flowchart LR
  zod[Esquemas Zod y @Endpoint] -- "pnpm contract:export" --> json[openapi.json]
  zod -. "fuera de producción" .-> docs["/api/v1/docs"]
  json -- "pnpm contract:generate" --> tipos[api.generated.ts en la app]
```

Los dos archivos se versionan y el CI los compara con su origen ([ADR-011](../decisiones/ADR-011-zod-openapi-contract.md)).

## Acceso a la base

```mermaid
sequenceDiagram
  participant R as Repositorio
  participant D as Database
  participant P as Postgres
  R->>D: asUser(claims, work)
  D->>P: begin
  D->>P: rol authenticated y claims, solo en esta transacción
  D->>R: work(tx)
  R->>P: consultas, con RLS aplicada
  D->>P: commit, o rollback si work falla
```

- `database/` es lo único que abre conexiones y que conoce `@nestjs/drizzle`; el linter impide importarlo, igual que `pg`, desde otra carpeta de `src/`.
- `DATABASE_URL` entra como `postgres`, que se salta RLS. Por eso la conexión no se entrega: se consulta con `asUser`. Con `null` en lugar de claims no hay usuario y no se ve ninguna fila.
- `ping()` es la excepción: comprueba la base sin leer tablas.
- Un trabajo sin usuario (el worker, H4-01) necesitará un método propio y explícito.
- `@nestjs/drizzle` (0.0.2) se probó y sirve: un pool por aplicación, cierre al apagar y registro de los errores de conexión, sin que el proceso caiga.

## Salud y cierre

| Ruta | Pregunta | Depende de |
|---|---|---|
| `GET /api/v1/health` | ¿El proceso está vivo? | Nada: reiniciar no arregla una dependencia caída |
| `GET /api/v1/health/ready` | ¿Puede atender? | Postgres acepta conexiones y la API no se está cerrando |

La segunda ejecuta `select 1` y espera como máximo 2 segundos. Al recibir SIGTERM, `ready` responde 503 durante un segundo y después la API cierra sus módulos.

## Proceso asíncrono

Finalizar una actividad guarda el cambio y un registro en `outbox_events` **en la misma transacción**. Un publicador pasa esos registros a BullMQ. Si Redis se cae o se vacía, los eventos siguen en Postgres. Los trabajos pueden llegar más de una vez, por eso todos son idempotentes.

En desarrollo y en la demo, el worker corre dentro del proceso de la API; se separa cambiando una variable, porque comparten código pero no estado en memoria.
