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
