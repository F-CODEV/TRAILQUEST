# Navegación

```mermaid
flowchart TD
  inicio{¿Hay sesión?} -- no --> auth
  inicio -- sí --> app
  subgraph auth["(auth)"]
    bienvenida --> login & registro
    login --> recuperar[Recuperar contraseña]
  end
  subgraph app["(app)"]
    explore[Explorar] --> ruta[Detalle de ruta] --> comparar[Comparación]
    activity[Actividad] --> curso[En curso] --> resumen[Resumen]
    activity --> detalle[Detalle de actividad]
    challenges[Desafíos] --> desafio[Detalle y progreso]
    teams[Equipos] --> equipo[Miembros y clasificación]
    profile[Perfil] --> billetera[Recompensas y canje] & ajustes[Ajustes]
  end
```

El diagrama es el destino. Existen la bienvenida, las pantallas de cuenta, las cinco secciones y el detalle de un desafío y de un equipo, estos con pantallas vacías.

## Árbol de rutas

| Archivo en `src/app` | Ruta | Qué es |
|---|---|---|
| `(auth)/welcome.tsx` | `/welcome` | Bienvenida, sin sesión |
| `(auth)/sign-up.tsx` | `/sign-up` | Crear cuenta |
| `(auth)/sign-in.tsx` | `/sign-in` | Iniciar sesión y llegada del enlace de confirmación |
| `(auth)/forgot-password.tsx` | `/forgot-password` | Pedir el enlace de recuperación |
| `reset-password.tsx` | `/reset-password` | Contraseña nueva, con o sin sesión |
| `(app)/(tabs)/index.tsx` | `/` | Explorar |
| `(app)/(tabs)/activity.tsx` | `/activity` | Actividad |
| `(app)/(tabs)/challenges/` | `/challenges`, `/challenges/{id}` | Desafíos: lista y detalle |
| `(app)/(tabs)/teams/` | `/teams`, `/teams/{id}` | Equipos: lista y detalle |
| `(app)/(tabs)/profile.tsx` | `/profile` | Perfil, tema y cerrar sesión |
| `catalog.tsx` | `/catalog` | Catálogo de componentes, solo desarrollo |
| `+not-found.tsx` | cualquier otra | Ruta desconocida |

Cada sección es una pestaña. Las que tienen detalle llevan su propia pila, así la barra sigue visible y volver regresa a la lista. Lo que deba cubrir la barra, como «En curso», irá en la pila de `(app)`, junto a `(tabs)`.

## Protección

`(app)` se protege en un solo lugar: `Stack.Protected` en el [`_layout.tsx` raíz](../../src/app/_layout.tsx). Ninguna pantalla comprueba la sesión por su cuenta. Sin sesión, cualquier ruta de `(app)` lleva a la bienvenida; al cerrar sesión, se borra el historial.

[`session-store.ts`](../../src/features/auth/application/session-store.ts) dice si hay sesión, y la lee del almacenamiento seguro antes del primer fotograma: no hay pantalla de espera ni parpadeo. Ver [sesión](flujos.md#sesión). La excepción a la protección es `/reset-password`, que abre un correo y por eso queda fuera de los dos grupos.

## Botón volver de Android

| Dónde está | A dónde va |
|---|---|
| Detalle de un desafío o equipo | A su lista, también si se llegó por un enlace |
| Crear cuenta o iniciar sesión | A la bienvenida |
| Recuperar contraseña | A iniciar sesión; a la bienvenida si se llegó desde un enlace vencido |
| Actividad, Desafíos, Equipos o Perfil | A Explorar |
| Explorar o bienvenida | Sale de la app |

## Enlaces profundos

Todo enlace con el esquema `trailquest://` pasa por [`+native-intent.ts`](../../src/app/+native-intent.ts) antes de abrir una ruta. Solo abren las rutas de la [lista permitida](../../src/core/navigation/deep-link.ts): las secciones, el catálogo (que la protección quita de las builds publicadas) y `challenges/{id}` y `teams/{id}` con un UUID. Un parámetro inválido, una consulta (`?`) o un fragmento (`#`) llevan a la pantalla de ruta desconocida.

Las dos excepciones son los enlaces de los correos, `sign-in` y `reset-password`, que sí traen consulta y fragmento. Zod solo deja pasar un código (un UUID) con su identificador de flujo, o un error de Supabase, del que se guarda únicamente que falló (`?link=failed`). Unos tokens en el enlace se rechazan.

El detalle vuelve a validar su `id` con el mismo esquema de Zod, porque también se llega desde dentro de la app.

Una ruta nueva **no se puede abrir por enlace hasta que se añade a la lista**. Un enlace a una ruta protegida abierto sin sesión termina en la bienvenida y no se recuerda para después de entrar.

## Rutas tipadas

`pnpm typecheck` genera primero los tipos de las rutas, así que un enlace a una ruta que no existe no compila. [`typed-routes.type-test.ts`](../../tests/typed-routes.type-test.ts) falla si los tipos no se generan. La comprobación cubre rutas absolutas: las relativas (`./otra`) se aceptan sin revisar, por eso no se usan.

## Pantallas de fallo

- **Ruta desconocida:** ofrece ir al inicio.
- **Error inesperado:** el [`ErrorBoundary`](../../src/features/system/presentation/error-screen.tsx) del layout raíz ofrece reintentar. No muestra el error, que puede llevar datos personales.

## Reglas para lo que falta

- «En curso» ocupa toda la pantalla y no se cierra con el gesto de volver: solo pausando o finalizando.
- Si hay una sesión sin terminar, la recuperación aparece antes que cualquier otra pantalla.
