# De Flutter a React Native

Equivalencias entre lo que ya se domina en Flutter y cómo está resuelto en este proyecto. Cada paso móvil añade aquí lo que introduce, con enlace al código.

| En Flutter | Aquí | Diferencia que importa |
|---|---|---|
| Widget | Componente (función) | No hay clase ni `BuildContext`; los datos llegan por props y hooks |
| `StatefulWidget`, `initState`, `dispose` | `useState`, `useEffect` y su función de limpieza | El efecto se repite cuando cambian sus dependencias, no solo al montar |
| BLoC | Máquina de estados propia y casos de uso | Eventos y estados son uniones discriminadas; el compilador exige tratarlos todos |
| Riverpod | TanStack Query para el servidor, Zustand para la interfaz | Se separa el dato remoto del estado local |
| `go_router` | Expo Router | La ruta es la ubicación del archivo |
| Drift | expo-sqlite con Drizzle | Consultas tipadas; la tarea en segundo plano abre su propia conexión |
| Isolates | Tarea en segundo plano y trabajo por lotes | El código JavaScript corre en un hilo; lo pesado se divide o se delega a código nativo |
| Platform Channels | Expo Modules | Se escribe en Swift y Kotlin con tipos hacia TypeScript |
| `ThemeData` | Tokens en `src/theme` | No hay herencia de estilos |
| `pubspec.yaml` | `package.json` y `app.json` | `app.json` genera los proyectos nativos |
| Widget test | React Native Testing Library | Se busca por rol y texto, como lo haría el usuario |
| `integration_test` | Maestro | Los flujos se escriben en YAML, fuera del código |
| Hot reload | Fast Refresh | Conserva el estado salvo que cambien los hooks |
| `freezed`, `json_serializable` | Zod | El tipo se deduce del esquema y además valida en ejecución |

## Por paso

Formato: qué problema había, cómo se haría en Flutter, cómo se hizo aquí y por qué.

### H1-05: tipos de la API generados

- **Problema:** la app y la API deben coincidir en cada campo, y un tipo escrito a mano se desactualiza sin avisar.
- **En Flutter:** un generador como `openapi-generator` o `swagger_parser` crea clases y cliente Dart, con `build_runner` para la serialización.
- **Aquí:** [`openapi-typescript`](https://openapi-ts.dev) crea solo tipos en [`api.generated.ts`](../../src/core/network/api.generated.ts), desde el [`openapi.json`](../../../trailquest-backend/openapi.json) del backend. No genera código que viaje en la app.
- **Por qué:** en TypeScript los tipos desaparecen al compilar y el JSON ya es un objeto, así que no hace falta serialización. La contrapartida es que un tipo no comprueba nada en ejecución: las respuestas críticas se validan con Zod (H1-10).
- **Uso:** `components['schemas']['Profile']` es el tipo del perfil.

### H1-06: tema, idiomas y formatos

- **Problema:** ningún color ni texto suelto, tema claro u oscuro y dos idiomas, sin que se pueda olvidar una traducción.
- **En Flutter:** `ThemeData` con `themeMode`, archivos ARB con `flutter_localizations` y `gen-l10n`, `intl` para los formatos y `shared_preferences` para recordar la elección.
- **Aquí:**
  - [`ThemeProvider`](../../src/theme/theme-provider.tsx) es un contexto de React, el equivalente a un `InheritedWidget`. `useTheme()` hace de `Theme.of(context)`. No hay herencia de estilos: cada componente pinta con los tokens.
  - Los textos son objetos de TypeScript. El tipo sale de [`es.ts`](../../src/i18n/es.ts) y [`en.ts`](../../src/i18n/en.ts) debe cumplirlo: no hay generación de código. `t.welcome.tagline` es una propiedad normal.
  - `useLocales()` de `expo-localization` vuelve a dibujar cuando cambia el idioma del teléfono.
  - [`expo-sqlite/kv-store`](../../src/theme/preference-storage.ts) lee de forma síncrona, a diferencia de `shared_preferences`: el primer fotograma ya tiene el tema elegido. Lo leído se valida con Zod.
  - Los [formatos](../../src/core/format/format.ts) usan `Intl`, incluido en JavaScript, y son funciones puras.
- **Diferencia que importa:** en Flutter las fuentes y el icono se declaran en `pubspec.yaml`. Aquí van en plugins de `app.json`, que se aplican al compilar: cambiarlos exige una nueva development build.

### H1-07: componentes del sistema de diseño

- **Problema:** construir una vez las piezas repetidas, accesibles y en los dos temas, y poder verlas juntas.
- **En Flutter:** `FilledButton`, `TextField` y `ListTile` de Material ya traen estados y semántica; se ajustan con `ThemeData`. Para lo propio se usa `Semantics`, y para verlo todo, `widgetbook`.
- **Aquí:**
  - React Native trae piezas sin estilo ni estados: [`Button`](../../src/components/atoms/button.tsx) es un `Pressable` con todo lo demás encima.
  - La semántica va en props: `accessibilityRole`, `accessibilityLabel` y `accessibilityState` hacen de `Semantics`; `accessible` en un `View` agrupa como `MergeSemantics`, y `aria-hidden` excluye como `ExcludeSemantics`.
  - `accessibilityLiveRegion` solo existe en Android. En iOS hay que anunciar a mano: [`useAnnouncement`](../../src/components/use-announcement.ts).
  - El texto crece solo con la preferencia del sistema, como con `textScaler`. Los iconos no: [`Icon`](../../src/components/atoms/icon.tsx) lee `fontScale` de `useWindowDimensions()`.
  - [`expo-symbols`](https://docs.expo.dev/versions/latest/sdk/symbols/) usa en iOS los iconos del sistema (SF Symbols). En Android los dibuja como texto con la fuente Material Symbols que trae el paquete, igual que `Icons` en Flutter. Al ser un módulo nativo, exige una nueva development build.
  - El catálogo es una ruta más dentro de `Stack.Protected` con `guard={__DEV__}`, el equivalente a `kDebugMode` en las redirecciones de `go_router`.
  - Las [pruebas](../../tests/app/catalog.test.tsx) buscan por rol y nombre; `renderRouter` monta la navegación real.

### H1-08: navegación y rutas protegidas

- **Problema:** cinco secciones, una sola puerta para lo que exige sesión y enlaces externos que no puedan abrir cualquier cosa.
- **En Flutter:** `go_router` con `StatefulShellRoute` para las pestañas, `redirect` para la sesión, `errorBuilder` para lo desconocido y `go_router_builder` para rutas tipadas.
- **Aquí:**
  - Las pestañas son un [`_layout.tsx`](../../src/app/%28app%29/%28tabs%29/_layout.tsx) con `Tabs`; cada carpeta con `Stack` es como una rama del shell, con su historial. Los paréntesis de `(app)` agrupan sin aparecer en la ruta.
  - No hay función `redirect`: [`Stack.Protected`](../../src/app/_layout.tsx) declara qué pantallas existen según una condición.
  - La sesión es un almacén mínimo leído con `useSyncExternalStore`, lo que `ValueListenableBuilder` hace con un `ValueNotifier`.
  - `+native-intent.ts` intercepta los enlaces antes de enrutarlos.
  - Las rutas tipadas se generan desde los archivos (`expo customize tsconfig.json`), sin anotaciones. Si no se generan, todo texto vale como ruta: por eso hay una [prueba de tipos](../../tests/typed-routes.type-test.ts).
  - Un `ErrorBoundary` exportado desde un layout atrapa lo que se lance al dibujar, como `ErrorWidget.builder`, y permite reintentar. No atrapa errores de eventos ni de código asíncrono.
- **Diferencia que importa:** toda ruta se puede abrir por enlace sin declarar nada. Lo que no deba abrirse hay que rechazarlo, y por eso hay una [lista permitida](../../src/core/navigation/deep-link.ts).
- **Al probar:** `renderRouter` monta las rutas reales. [Las pruebas](../../tests/app/navigation.test.tsx) usan la implementación Android de `BackHandler`, porque Jest corre como iOS.

### H1-09: cuentas y sesión

- **Problema:** entrar, seguir dentro sin Internet, recuperar la contraseña desde un correo y no guardar un token fuera del almacenamiento seguro.
- **En Flutter:** `supabase_flutter` restaura la sesión, escucha los enlaces y refresca solo; `flutter_secure_storage` como almacenamiento propio, y `Form` con `TextFormField` y sus `validator`.
- **Aquí:**
  - Solo [`@supabase/auth-js`](../../src/features/auth/infrastructure/supabase-auth.ts). Los enlaces no los procesa la librería: llegan como una ruta más y la pantalla entrega el código.
  - [`expo-secure-store`](../../src/features/auth/infrastructure/secure-session-storage.ts) es `flutter_secure_storage`, con lectura síncrona y un límite de tamaño que obliga a partir la sesión.
  - [React Hook Form](../../src/features/auth/presentation/auth-field.tsx) hace de `Form`: `useController` conecta cada campo, como `FormField<T>`, y solo vuelve a dibujar el campo que cambia. Las reglas no van en el widget, sino en un [esquema de Zod](../../src/features/auth/domain/credentials.ts) que se prueba sin pantalla y devuelve códigos que la pantalla traduce.
  - El doble envío se corta con un `useRef`: el estado no cambia hasta el siguiente dibujo, a diferencia de un campo de un `State`.
  - La [composición](../../src/features/auth/auth.ts) es un módulo con una instancia perezosa, donde en Flutter habría un proveedor de Riverpod o `get_it`.
  - Lo que en Dart da `package:crypto`, aquí lo da un módulo nativo que se instala como [`crypto` global](../../src/core/crypto/web-crypto.ts).
- **Al probar:** la librería real contra un [servidor falso](../../tests/fakes/auth-server.ts) que responde a `fetch`, con los temporizadores de Jest para los reintentos. Es el papel de `MockClient` de `package:http`.
