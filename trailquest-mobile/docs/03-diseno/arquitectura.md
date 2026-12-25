# Arquitectura de la app

## Capas

```mermaid
flowchart TB
  subgraph presentation
    rutas[Rutas en src/app] --> pantallas[Pantallas y hooks]
  end
  subgraph application
    casos[Casos de uso y coordinadores]
  end
  subgraph domain
    reglas[Sesión, métricas, políticas]
  end
  subgraph infrastructure
    gps[Ubicación] ; sqlite[(SQLite)] ; http[Cliente API] ; mapa[Mapbox]
  end
  pantallas --> casos --> reglas
  gps & sqlite & http -. implementan puertos de .-> casos
  pantallas --> mapa
```

El linter impide que `domain` importe Expo, React o Drizzle, y que un átomo use una molécula.

## Tres clases de estado

| Estado | Dónde vive | Ejemplo |
|---|---|---|
| Actividad en curso y cola | SQLite | Puntos, sesión, operaciones pendientes |
| Datos del servidor | TanStack Query | Desafíos, clasificación |
| Interfaz | Zustand o estado local | Pestaña elegida, modo de batería |

La pantalla de actividad **lee de SQLite**, no del GPS. Así, lo que se ve es lo que está guardado, y abrir la app después de una interrupción muestra lo mismo que antes.

## Tarea en segundo plano

```mermaid
flowchart LR
  so[Sistema operativo] --> tarea[location-task: definida fuera de React]
  tarea --> coord[Coordinador de seguimiento]
  coord --> dominio[Evaluar punto y métricas]
  coord --> db[(SQLite)]
  db --> ui[Pantalla, si está abierta]
```

El sistema puede despertar la app solo para ejecutar la tarea, sin interfaz. Por eso la tarea se registra al cargar el módulo, abre su propia conexión y no depende de ningún componente ni estado en memoria.

## Estructura de carpetas

La del PRD 4.3. Regla para decidir dónde va un componente: si conoce el producto (una actividad, un desafío), vive en su `feature`; si serviría en otra app, vive en `components`.
