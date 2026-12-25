# Modelo de dominio

```mermaid
classDiagram
  class Activity {
    +ActivityId id
    +UserId owner
    +ActivityStatus status
    +Visibility visibility
    +complete(lastSequence, pointCount)
  }
  class LocationPoint {
    +number sequence
    +Coordinates position
    +number accuracy
    +Date recordedAt
  }
  class Track {
    +distance() Meters
    +missingRanges(lastSequence) Range[]
    +anomalies(policy) Anomaly[]
  }
  class RouteValidation {
    +ValidationStatus status
    +string algorithmVersion
    +Metrics metrics
  }
  class Anomaly {
    +AnomalyType type
    +Severity severity
    +number pointSequence
  }
  class Route {
    +LineString path
    +Meters distance
  }
  class Checkpoint {
    +Coordinates position
    +Meters radius
    +number sequence
  }
  class Challenge {
    +DateRange period
    +Goal goal
    +accepts(activity) boolean
  }
  class Team
  class RewardTransaction {
    +number points
    +RewardSource source
  }
  class RewardRedemption
  class Reward {
    +number cost
    +number stock
  }

  Activity "1" *-- "1" Track
  Track "1" o-- "*" LocationPoint
  Activity "1" --> "0..1" RouteValidation
  RouteValidation "1" *-- "*" Anomaly
  Challenge "0..1" --> "0..1" Route
  Challenge "1" *-- "*" Checkpoint
  Activity "*" --> "0..1" Challenge
  Team "1" o-- "*" Activity : suma
  RouteValidation "1" --> "0..1" RewardTransaction : si es aceptada
  RewardRedemption --> Reward
  RewardRedemption --> RewardTransaction : descuenta
```

- **Raíces de agregado:** `Activity`, `Challenge`, `Team` y `Reward`. Se guardan enteras en una transacción y se refieren entre sí por identificador.
- **Value objects:** `Coordinates`, `Meters`, `DateRange` y los identificadores. Se validan al construirse, así que el resto del código no repite comprobaciones.
- **`Track` no se guarda:** se construye con los puntos y concentra los cálculos. La app tiene su propia versión para mostrar métricas en vivo; la del servidor es la que cuenta.
