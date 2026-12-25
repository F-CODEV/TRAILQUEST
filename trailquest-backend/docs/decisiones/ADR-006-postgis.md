# ADR-006: PostGIS para lo geoespacial

**Estado:** aceptado

## Contexto

El producto busca rutas cercanas, comprueba si alguien pasó por un punto y compara trayectorias. Hacerlo en la aplicación obliga a traer miles de puntos a memoria.

## Alternativas

- **Calcular en Node con fórmulas propias:** sin extensiones, pero sin índice espacial. Cada búsqueda recorre toda la tabla.
- **Un servicio geoespacial aparte:** potente, pero duplica datos y añade operación a un proyecto pequeño.
- **PostGIS:** índices GiST, funciones probadas y los datos en la misma transacción que el resto.

## Decisión

PostGIS, en el esquema `extensions` como recomienda Supabase. `geography` para distancias en metros entre puntos; `geometry` para trayectorias y operaciones de línea.

## Consecuencias

- Las consultas por cercanía usan `ST_DWithin`, que aprovecha el índice. `ST_Distance` en un `where` no lo hace.
- El orden de coordenadas en PostGIS es longitud, latitud. La conversión queda en un solo archivo, con prueba.
- Las pruebas necesitan un Postgres real; no sirve una base simulada.
