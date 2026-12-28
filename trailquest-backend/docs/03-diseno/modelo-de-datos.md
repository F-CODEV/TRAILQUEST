# Modelo de datos

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : extiende
  PROFILES ||--o{ ACTIVITIES : registra
  ACTIVITIES ||--o{ LOCATION_POINTS : contiene
  ACTIVITIES ||--o{ ACTIVITY_SYNC_BATCHES : recibe
  ACTIVITIES ||--o{ ACTIVITY_VALIDATIONS : obtiene
  ACTIVITIES ||--o{ CHECKPOINT_VISITS : cumple
  ROUTES ||--o{ CHALLENGES : define
  CHALLENGES ||--o{ CHECKPOINTS : tiene
  CHALLENGES ||--o{ CHALLENGE_PARTICIPANTS : inscribe
  PROFILES ||--o{ CHALLENGE_PARTICIPANTS : participa
  CHECKPOINTS ||--o{ CHECKPOINT_VISITS : registra
  TEAMS ||--o{ TEAM_MEMBERS : agrupa
  PROFILES ||--o| TEAM_MEMBERS : pertenece
  PROFILES ||--o{ REWARD_TRANSACTIONS : acumula
  REWARDS ||--o{ REWARD_REDEMPTIONS : entrega
  REWARD_REDEMPTIONS ||--|| REWARD_TRANSACTIONS : descuenta

  PROFILES {
    uuid id PK "igual a auth.users.id"
    text display_name
    text locale
    text units
  }
  ACTIVITIES {
    uuid id PK "lo genera la app"
    uuid user_id FK
    text status
    text visibility
    timestamptz started_at
    timestamptz ended_at
    double distance_m "calculada en el servidor"
  }
  LOCATION_POINTS {
    uuid id PK
    uuid activity_id FK
    integer sequence "única por actividad"
    geography position "Point 4326, GiST"
    real accuracy
    timestamptz recorded_at
  }
  ACTIVITY_SYNC_BATCHES {
    uuid idempotency_key PK
    uuid activity_id FK
    text payload_hash
    integer accepted
  }
  ACTIVITY_VALIDATIONS {
    uuid id PK
    uuid activity_id FK
    text algorithm_version "única por actividad"
    text status
    jsonb metrics
    jsonb anomalies
  }
  REWARD_TRANSACTIONS {
    uuid id PK
    uuid user_id FK
    integer points
    text source_type
    uuid source_id "única con source_type"
  }
```

`outbox_events` guarda tipo, contenido, intentos y fecha de publicación; no se relaciona con otras tablas.

## Restricciones que sostienen las reglas

| Regla | Restricción |
|---|---|
| RN-05 Punto único | `unique (activity_id, sequence)` e `insert ... on conflict do nothing` |
| RN-11 Validación por versión | `unique (activity_id, algorithm_version)` |
| RN-15 Inscripción única | `primary key (challenge_id, user_id)` |
| RN-16 Un equipo por persona | `unique (user_id)` en `team_members` |
| RN-19 Puntos una sola vez | `unique (source_type, source_id)` en `reward_transactions` |
| RN-20 Historial inalterable | Sin permisos de `update` ni `delete` para el rol de la API |

La base de datos impide el duplicado aunque el código falle. El código captura la violación y responde lo que corresponda; no consulta antes para «ver si existe».

## Perfiles

Un disparador sobre `auth.users` crea el perfil al registrarse la cuenta, y se borra con ella. `display_name` admite hasta 50 caracteres (vacío al principio), `locale` es `es` (por defecto) o `en` y `units` es `metric` (por defecto) o `imperial`. Las unidades solo cambian cómo muestra la app las distancias: la API trabaja siempre en metros.

| Rol | Puede |
|---|---|
| `authenticated` | Leer su perfil y cambiar `display_name`, `locale` y `units` |
| `anon` | Nada |

Nadie crea ni borra perfiles desde la API. La función del disparador vive en el esquema `private`, que la Data API no expone.

## Migraciones

1. `pnpm supabase migration new nombre_del_cambio`.
2. Escribir el SQL: tabla, restricciones, índices, RLS y políticas en el mismo archivo.
3. Actualizar el esquema de Drizzle y la prueba que lo compara con la base real.
4. `pnpm supabase db reset` para aplicar todo desde cero.

Una migración que ya está en `main` no se edita: se corrige con otra. PostGIS se instala en el esquema `extensions`.

El mismo esquema se describe para Drizzle en `src/database/schema.ts`. `test/schema.e2e-spec.ts` compara las tablas de `public` con ese archivo (columnas, tipos, nulos, valores por defecto y clave primaria) y falla si difieren. No compara políticas, índices ni claves foráneas: de las políticas se ocupa pgTAP.
