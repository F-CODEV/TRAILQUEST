# Convenciones del backend

## Código

- ESM: las importaciones relativas terminan en `.js`.
- Un esquema Zod por entrada y salida; el tipo se deriva del esquema. No hay clases DTO.
- Los errores de negocio son clases del dominio. Un único filtro los convierte a `application/problem+json`.
- Fechas en UTC y `timestamptz`. Distancias en metros y velocidades en m/s, con la unidad en el nombre: `distanceM`.
- Coordenadas siempre como objeto `{ latitude, longitude }`. PostGIS usa el orden inverso (longitud, latitud); la conversión vive solo en `database/`.
- Paginación por cursor, no por desplazamiento.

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
| `pnpm test:e2e` | Integración; necesita Supabase local |
| `pnpm env:init` | Crea el archivo de entorno local desde el ejemplo |
