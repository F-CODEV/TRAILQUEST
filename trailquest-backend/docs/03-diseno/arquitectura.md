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
  req[Solicitud] --> ctx[requestContext: identificador y log final]
  ctx --> body[Lector del cuerpo]
  body --> pipe[Pipe: esquema Zod]
  pipe --> handler[Controlador]
  handler --> res[Respuesta]
  body -. error .-> problem[sendProblem: problem+json]
  pipe -. error .-> problem
  handler -. error .-> problem
  ctx -. ruta desconocida .-> problem
```

`src/configure-app.ts` monta lo que no puede declararse en un módulo (el identificador de solicitud, el prefijo `/api/v1` y la respuesta para rutas fuera del prefijo) y lo usan `main.ts` y las pruebas. El filtro y el pipe globales se declaran en `AppModule`.

## Salud y cierre

| Ruta | Pregunta | Depende de |
|---|---|---|
| `GET /api/v1/health` | ¿El proceso está vivo? | Nada: reiniciar no arregla una dependencia caída |
| `GET /api/v1/health/ready` | ¿Puede atender? | Postgres acepta conexiones y la API no se está cerrando |

Hasta que H1-02 añada el cliente de base de datos, la segunda solo abre una conexión TCP a `DATABASE_URL`. Al recibir SIGTERM, `ready` responde 503 durante un segundo y después la API cierra sus módulos.

## Proceso asíncrono

Finalizar una actividad guarda el cambio y un registro en `outbox_events` **en la misma transacción**. Un publicador pasa esos registros a BullMQ. Si Redis se cae o se vacía, los eventos siguen en Postgres. Los trabajos pueden llegar más de una vez, por eso todos son idempotentes.

En desarrollo y en la demo, el worker corre dentro del proceso de la API; se separa cambiando una variable, porque comparten código pero no estado en memoria.
