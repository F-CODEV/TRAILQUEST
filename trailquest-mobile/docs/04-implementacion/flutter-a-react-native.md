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
