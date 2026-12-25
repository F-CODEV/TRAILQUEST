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

Todavía no hay pasos móviles terminados. Formato: qué problema había, cómo se haría en Flutter, cómo se hizo aquí y por qué.
