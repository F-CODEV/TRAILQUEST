# ADR-002: Arquitectura por funcionalidades con capas

**Estado:** aceptado

## Contexto

El seguimiento, la sincronización y la validación tienen reglas complejas que deben probarse sin teléfono. Otras partes, como ajustes, casi no tienen reglas.

## Alternativas

- **Carpetas por tipo** (`screens`, `hooks`, `services`): simple al inicio; una función queda repartida por todo el proyecto.
- **Clean Architecture en todo:** uniforme, pero llena de capas vacías las partes simples.
- **Por funcionalidad, con capas solo donde hay reglas.**

## Decisión

La tercera. `activities`, `synchronization`, `routes` y `rewards` usan las cuatro capas. Las demás empiezan con `presentation` y añaden capas cuando aparecen reglas.

## Consecuencias

- El dominio corre en milisegundos en Jest, sin simular nada nativo.
- Hay que decidir en cada función cuántas capas necesita. El criterio: ¿hay una regla que pueda romperse?
- ESLint verifica las fronteras, así que no dependen de la memoria de quien revisa.
