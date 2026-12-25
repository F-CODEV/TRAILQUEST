# Modelo de dominio de la app

```mermaid
classDiagram
  class TrackingSession {
    +ActivityId id
    +TrackingState state
    +number nextSequence
    +dispatch(event) TrackingSession
  }
  class LocationPoint {
    +number sequence
    +number latitude
    +number longitude
    +number accuracy
    +number timestamp
  }
  class PointAssessment {
    +boolean countsForDistance
    +RejectionReason reason
  }
  class ActivityMetrics {
    +number distanceM
    +number movingTimeMs
    +number elapsedTimeMs
    +number paceSecPerKm
    +add(point, assessment) ActivityMetrics
  }
  class SamplingPolicy {
    +select(conditions) SamplingProfile
  }
  class SyncOperation {
    +string idempotencyKey
    +SyncStatus status
    +number attempts
    +nextAttemptAt(now) number
  }

  TrackingSession "1" *-- "1" ActivityMetrics
  TrackingSession "1" o-- "*" LocationPoint
  LocationPoint "1" --> "1" PointAssessment
  TrackingSession ..> SamplingPolicy
  SyncOperation "*" --> "1" TrackingSession
```

- Todo el dominio es **inmutable y sin efectos**: recibe un evento o un punto y devuelve un estado nuevo. Por eso se prueba sin teléfono.
- El reloj y el generador de identificadores se reciben como parámetros. Las pruebas controlan el tiempo.
- `PointAssessment` explica por qué un punto no cuenta: baja precisión, repetido, salto o velocidad improbable. El punto se guarda igual.
