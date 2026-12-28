# Secuencias

## Sincronizar y finalizar

```mermaid
sequenceDiagram
  autonumber
  participant App
  participant API
  participant DB as Postgres
  participant Worker

  App->>API: POST /activities (id generado en el teléfono)
  API->>DB: insert, o devuelve la existente
  API-->>App: 201 o 200
  loop Por cada lote
    App->>API: POST /activities/:id/points/batch + Idempotency-Key
    API->>DB: begin: registra el lote e inserta puntos sin repetir
    API-->>App: aceptados y repetidos
  end
  App->>API: POST /activities/:id/complete (última secuencia, total)
  alt Faltan puntos
    API-->>App: 409 con los rangos ausentes
    App->>API: reenvía esos rangos
  else Están todos
    API->>DB: begin: estado completada + evento en la outbox
    API-->>App: 200
  end
  Worker->>DB: toma el evento
  Worker->>DB: guarda validación y, si es aceptada, los puntos ganados
  App->>API: GET /activities/:id
  API-->>App: resultado de la validación
```

Si la respuesta de un lote se pierde, la app lo reenvía con la misma clave y recibe el mismo resultado.

## Solicitud autenticada

```mermaid
sequenceDiagram
  autonumber
  participant App
  participant Guard as Guard global (SupabaseAuth)
  participant Keys as SupabaseKeys (caché)
  participant JWKS as Supabase JWKS
  participant Repo as Repositorio
  participant DB as Postgres

  App->>Guard: Authorization: Bearer token
  Guard->>Guard: forma y algoritmo (ES256 o RS256)
  Guard->>Keys: clave del kid
  opt Caché con 9 min, o kid desconocido y 30 s desde la última descarga
    Keys->>JWKS: GET /auth/v1/.well-known/jwks.json
    JWKS-->>Keys: claves públicas
  end
  alt Sin claves de menos de 10 min
    Keys-->>App: 503 SERVICE_UNAVAILABLE
  else
    Keys-->>Guard: clave pública, o ninguna
    Guard->>Guard: firma, emisor, audiencia, expiración y sub
    alt Algo falla
      Guard-->>App: 401 UNAUTHORIZED + WWW-Authenticate
    else
      Guard->>Repo: claims del usuario, sin user_metadata
      Repo->>DB: transacción con el rol authenticated y esos claims
      DB-->>Repo: solo las filas que permite RLS
      Repo-->>App: 200, o 404 PROFILE_NOT_FOUND
    end
  end
```

El repositorio filtra por propietario y, además, la conexión actúa como ese usuario. Si una consulta olvida el filtro, RLS devuelve cero filas. Una ruta marcada con `@Public()` no pasa por nada de esto.
