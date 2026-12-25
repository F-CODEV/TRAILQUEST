# Máquina de estados de la actividad

```mermaid
stateDiagram-v2
  [*] --> IDLE
  IDLE --> PREPARING: START
  IDLE --> RECOVERING: UNFINISHED_SESSION_FOUND
  PREPARING --> RECORDING: READY
  PREPARING --> PERMISSION_DENIED: PERMISSION_DENIED
  PREPARING --> GPS_UNAVAILABLE: GPS_LOST
  PERMISSION_DENIED --> PREPARING: RETRY
  PERMISSION_DENIED --> IDLE: CANCEL
  GPS_UNAVAILABLE --> PREPARING: RETRY
  GPS_UNAVAILABLE --> IDLE: CANCEL
  RECORDING --> PAUSED: PAUSE
  PAUSED --> RECORDING: RESUME
  RECORDING --> INTERRUPTED: TRACKING_LOST
  INTERRUPTED --> RECORDING: RESUME
  RECORDING --> FINALIZING: FINISH
  PAUSED --> FINALIZING: FINISH
  INTERRUPTED --> FINALIZING: FINISH
  RECOVERING --> RECORDING: RESUME
  RECOVERING --> FINALIZING: FINISH
  RECOVERING --> IDLE: DISCARD
  FINALIZING --> COMPLETED: SAVED
  FINALIZING --> FAILED: SAVE_FAILED
  FAILED --> RECOVERING: RETRY
  COMPLETED --> [*]
```

## Reglas

- Una transición que no aparece aquí se rechaza y se registra; no lanza un error hacia la interfaz.
- El estado se guarda en SQLite **antes** de avisar a la pantalla. Si el proceso muere entre ambos pasos, no se pierde nada.
- `TRACKING_LOST` cubre un permiso retirado, la ubicación apagada o la ausencia de puntos durante el tiempo configurado.
- Señal débil no es un estado: la grabación sigue y la pantalla lo indica.
- `RECOVERING` parte de lo que hay en SQLite. No distingue si la app se cerró, falló o el teléfono se reinició.

Los once estados son los del PRD 5.1. El tipo de TypeScript es una unión discriminada: cada estado lleva solo los datos que existen en él, y el compilador obliga a tratar todos.
