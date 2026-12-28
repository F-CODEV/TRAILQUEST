# ADR-011: Zod como fuente del contrato y cliente generado

**Estado:** aceptado

## Contexto

La app y la API deben coincidir en cada campo. Mantener tipos a mano en ambos lados falla en silencio.

## Alternativas

- **Clases DTO con class-validator:** lo habitual en Nest, pero la clase y sus decoradores pueden contradecirse.
- **Paquete compartido con los esquemas:** tipado directo, pero acopla las dependencias y versiones de ambos proyectos.
- **Esquemas Zod en la API, OpenAPI publicado y cliente generado.**

## Decisión

La tercera. NestJS 12 valida con esquemas Zod de forma nativa. La API exporta su contrato a un archivo versionado, y de él se generan los tipos del cliente de la app con `openapi-typescript`, usados con `openapi-fetch`.

## Consecuencias

- Un cambio incompatible rompe la compilación de la app en el mismo PR.
- CI regenera contrato y cliente, y falla si no coinciden con lo versionado.
- La app también valida las respuestas críticas en tiempo de ejecución: un tipo generado no protege de un servidor con otra versión.

## Implementación (H1-05)

| Qué | Dónde |
|---|---|
| Descripción de cada ruta: identificador, resumen, respuesta y errores | `@Endpoint`, en [`endpoint.ts`](../../src/common/http/endpoint.ts) |
| Documento OpenAPI y documentación interactiva | [`src/contract/openapi.ts`](../../src/contract/openapi.ts) |
| Contrato versionado | [`openapi.json`](../../openapi.json), con `pnpm contract:export` |
| Tipos de la app | `trailquest-mobile/src/core/network/api.generated.ts`, con `pnpm contract:generate` |

- Se usa `@nestjs/swagger`, que convierte los esquemas Zod por sí mismo. Un esquema con `.meta({ id })` sale como un tipo con ese nombre.
- `pnpm run ci` falla en el backend si `openapi.json` no es el que describe el código, y en la app si sus tipos no salen de ese archivo.
- La documentación (`/api/v1/docs`) no pasa por los guards: fuera de producción queda abierta a quien llegue a la API y en producción no se monta.
- La app recibe solo tipos. El cliente `openapi-fetch`, el token y la validación de respuestas llegan en H1-10.
- Los tipos no reflejan reglas como el largo máximo: un cambio así actualiza `openapi.json` sin cambiar el archivo de la app.

**Pendiente:** en GitHub, el trabajo `mobile` solo corre si cambia algo de la app. Hasta que su filtro de `ci.yml` incluya `trailquest-backend/openapi.json`, un PR que cambie el contrato y olvide los tipos pasa el CI.
