# Convenciones del backend

## Código

- ESM: las importaciones relativas terminan en `.js`.
- Un esquema Zod por entrada y salida; el tipo se deriva del esquema. No hay clases DTO.
- Los errores de negocio son clases del dominio. Un único filtro los convierte a `application/problem+json`.
- Fechas en UTC y `timestamptz`. Distancias en metros y velocidades en m/s, con la unidad en el nombre: `distanceM`.
- Coordenadas siempre como objeto `{ latitude, longitude }`. PostGIS usa el orden inverso (longitud, latitud); la conversión vive solo en `database/`.
- Paginación por cursor, no por desplazamiento.

## Configuración

El esquema Zod de `src/config/env.ts` es la única lista de variables. Una nueva se añade allí, en `.env.example` y en el README. El código la pide a `ConfigService<Env, true>`; el linter prohíbe `process.env`.

## Contrato

Cada ruta se describe con `@Endpoint` ([ADR-011](../decisiones/ADR-011-zod-openapi-contract.md)):

```ts
@Get()
@Endpoint({
  id: 'getOwnProfile',
  summary: 'Read the profile of the signed-in user',
  answers: profileSchema,
  errors: { 404: 'PROFILE_NOT_FOUND' },
})
```

- Se supone que la ruta pide token. Una ruta `@Public()` añade además `anonymous: true`; una prueba compara ambas cosas llamando sin token.
- Una ruta que lee un cuerpo añade `...BODY_ERRORS`.
- Los errores comunes (429, 500 y, con token, 401 y 503) ya están; aquí se listan los propios con su `code`.
- Los esquemas de entrada y salida llevan `.meta({ id: 'Nombre' })`. Una regla que OpenAPI no puede leer (`refine`) se repite en `meta`.
- Tras cambiar un esquema o una ruta: `pnpm contract:export` aquí y `pnpm contract:generate` en la app, y se versionan los dos archivos.

## Errores

Toda respuesta de error es `application/problem+json` (RFC 9457) y la escribe un solo sitio, `sendProblem`:

| Campo | Contenido |
|---|---|
| `type` | Siempre `about:blank` |
| `title`, `status` | Los del código HTTP |
| `code` | Estable y en mayúsculas; la app elige su texto con él |
| `requestId` | El de la cabecera `x-request-id` y el de los logs |
| `errors` | Solo al fallar la validación: `field` y `message`, sin el valor recibido |

| Lo que se lanza | Estado | `code` |
|---|---|---|
| Fallo de un esquema Zod | 400 | `VALIDATION_FAILED` |
| `DomainError` de tipo `not_found`, `forbidden`, `conflict`, `rule_violation` | 404, 403, 409, 422 | El que declare, por ejemplo `ACTIVITY_ALREADY_COMPLETED` |
| `HttpException` de Nest o error del lector del cuerpo | El suyo | Según el estado: `NOT_FOUND`, `PAYLOAD_TOO_LARGE`… |
| Cualquier otra cosa | 500 | `INTERNAL_ERROR` |

El mensaje de una excepción nunca llega al cliente: puede citar la solicitud o una consulta. Si la app necesita distinguir un caso, se le da un `code` propio.

## Logs

Un objeto JSON por línea, con `timestamp`, `level`, `context`, `message` y `requestId`. Se escribe con `Logger` de Nest, pasando los datos como objeto:

```ts
this.logger.log('Request completed', { method, statusCode, durationMs });
```

- **Lista de campos permitidos**, en `src/common/logging/log-entry.ts`, cada uno con su esquema. Lo demás se descarta. Para registrar un campo nuevo se añade allí con el esquema más estrecho posible.
- **Errores:** nombre, código y traza, **sin el mensaje** (un error de Postgres cita los valores de la fila). Solo se escribe el de un `SafeError`, compuesto con texto fijo del código.
- **Texto libre:** `scrub` quita correos, tokens, credenciales de una URL y números con tres o más decimales. Es la segunda barrera; no justifica interpolar datos en un mensaje.
- **Rutas:** se registra la plantilla (`/api/v1/activities/:id`), nunca la URL.
- `debug` y `verbose` no se escriben.

## Nombres

| Qué | Ejemplo |
|---|---|
| Caso de uso | `complete-activity.use-case.ts` |
| Puerto | `activity.repository.ts` en `application/` |
| Implementación | `drizzle-activity.repository.ts` en `infrastructure/` |
| Prueba unitaria | `track.spec.ts`, junto al código |
| Prueba de integración | `test/activities.e2e-spec.ts` |
| Tabla y columna | `location_points.recorded_at` |

## Comandos

| Comando | Qué hace |
|---|---|
| `pnpm verify` | Tipos, lint, formato y pruebas, en paralelo |
| `pnpm start:dev` | API con recarga |
| `pnpm test:e2e` | Compila y prueba la API por HTTP y como proceso, contra Supabase local |
| `pnpm contract:export` | Escribe `openapi.json` |
| `pnpm contract:check` | Falla si `openapi.json` no está al día |
| `pnpm supabase test db` | Pruebas pgTAP |
| `pnpm run ci` | Todo lo anterior, como en GitHub; borra la base local |
| `pnpm env:init` | Crea el archivo de entorno local desde el ejemplo |
