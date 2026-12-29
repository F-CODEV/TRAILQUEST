# Convenciones de la app

## Código

- Las rutas de `src/app` solo conectan: importan una pantalla y le pasan parámetros.
- Los enlaces usan rutas absolutas (`/teams`), que el compilador comprueba. Los parámetros de una ruta se validan con Zod antes de usarse.
- Ninguna pantalla comprueba la sesión: la protección está en el [layout raíz](../../src/app/_layout.tsx). Ver [navegación](../03-diseno/navegacion.md).
- Todo texto visible sale de `src/i18n`, con `useI18n()`. Las claves están tipadas; falta de traducción es error de compilación.
- Todo color, espacio y tamaño sale de `src/theme`. No hay valores sueltos en los estilos.
- ESLint rechaza colores literales y textos visibles fuera de `src/theme/colors.ts` y `src/i18n` ([regla](../../eslint/no-loose-values.js)). Revisa JSX, las props de texto, las opciones de navegación, `Alert` y `ToastAndroid`. No ve un texto guardado antes en una variable ni en una propiedad que no esté en la lista: eso lo mira la revisión.
- Lo que entra por red, SQLite o ubicación se valida con Zod en `infrastructure`. Los enlaces externos, en [`core/navigation`](../../src/core/navigation/deep-link.ts).
- Los tipos de la API salen de `src/core/network/api.generated.ts`. No se edita a mano: se regenera con `pnpm contract:generate` cuando cambia `openapi.json` del backend.
- Las variables `EXPO_PUBLIC_*` se leen solo en `core/config` y se validan al arrancar. Son públicas: van dentro de la app.
- Los componentes interactivos llevan `testID` estable y etiqueta de accesibilidad.
- Los formularios usan React Hook Form con un esquema de Zod en `domain`; el esquema devuelve códigos de error y la pantalla los traduce.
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
| `pnpm verify` | Tipos y, después, lint, formato y pruebas en paralelo |
| `pnpm typecheck` | Genera los tipos de las rutas y comprueba los tipos |
| `pnpm test:lint-rules` | Comprueba que ESLint rechaza colores y textos sueltos |
| `node scripts/brand-assets.mjs` | Genera el icono y la pantalla de carga desde los tokens |
| `pnpm android`, `pnpm ios` | Compila e instala la app de desarrollo |
| `pnpm start` | Solo el servidor, con la app ya instalada |
| `pnpm e2e` | Flujos Maestro en el dispositivo conectado |
| `pnpm contract:generate` | Crea los tipos de la API desde el contrato del backend |
| `pnpm contract:check` | Falla si esos tipos no están al día |
| `pnpm run ci` | `verify` y `contract:check`, como en GitHub |

Las carpetas `android/` e `ios/` se generan. La configuración nativa se cambia en `app.json`.
