# Estados

## Actividad en el servidor

```mermaid
stateDiagram-v2
  [*] --> receiving: crear
  receiving --> receiving: recibir lote
  receiving --> completed: finalizar con todos los puntos
  receiving --> discarded: descartar
  completed --> [*]
  discarded --> [*]
```

El servidor no necesita conocer las pausas para guardar datos: llegan como eventos de la actividad y solo afectan el tiempo en movimiento.

## Validación

```mermaid
stateDiagram-v2
  [*] --> pending: actividad completada
  pending --> processing: el worker toma el trabajo
  processing --> pending: error temporal, se reintenta
  processing --> failed: se agotan los intentos
  failed --> pending: reproceso manual
  processing --> accepted
  processing --> review: hay dudas
  processing --> rejected
  review --> accepted: revisión favorable
  review --> rejected: revisión desfavorable
```

Solo `accepted` genera puntos. `review` existe para no castigar errores del GPS.
