# Convenciones de la app

## Código

- Las rutas de `src/app` solo conectan: importan una pantalla y le pasan parámetros.
- Todo texto visible sale de `src/i18n`. Las claves están tipadas; falta de traducción es error de compilación.
- Todo color, espacio y tamaño sale de `src/theme`. No hay valores sueltos en los estilos.
- Lo que entra por red, SQLite, enlaces o ubicación se valida con Zod en `infrastructure`.
- Los tipos de la API salen de `src/core/network/api.generated.ts`. No se edita a mano: se regenera con `pnpm contract:generate` cuando cambia `openapi.json` del backend.
- Las variables `EXPO_PUBLIC_*` se leen solo en `core/config` y se validan al arrancar. Son públicas: van dentro de la app.
- Los componentes interactivos llevan `testID` estable y etiqueta de accesibilidad.
- El compilador de React está activo; no se añade `useMemo` ni `useCallback` sin una medición.

## Nombres

| Qué | Ejemplo |
|---|---|
| Archivo | `tracking-session.ts`, `metric-tile.tsx` |
| Componente | `MetricTile` |
| Hook | `useActiveActivity` en `use-active-activity.ts` |
| Prueba | `tracking-session.test.ts`, junto al código |
| `testID` | `activity-start-button` |

## Comandos

| Comando | Qué hace |
|---|---|
| `pnpm verify` | Tipos, lint, formato y pruebas, en paralelo |
| `pnpm android`, `pnpm ios` | Compila e instala la app de desarrollo |
| `pnpm start` | Solo el servidor, con la app ya instalada |
| `pnpm e2e` | Flujos Maestro en el dispositivo conectado |
| `pnpm contract:generate` | Crea los tipos de la API desde el contrato del backend |
| `pnpm contract:check` | Falla si esos tipos no están al día |
| `pnpm run ci` | `verify` y `contract:check`, como en GitHub |

Las carpetas `android/` e `ios/` se generan. La configuración nativa se cambia en `app.json`.
