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
  participant App
  participant Guard as Guard de autenticación
  participant JWKS as Supabase JWKS
  participant Repo as Repositorio
  participant DB as Postgres

  App->>Guard: Authorization: Bearer token
  alt Clave no conocida
    Guard->>JWKS: descarga las claves públicas
    JWKS-->>Guard: claves (en caché 10 min como máximo)
  end
  Guard->>Guard: firma, emisor, audiencia y expiración
  Guard->>Repo: usuario del token
  Repo->>DB: transacción con el rol authenticated y los claims del usuario
  DB-->>Repo: solo las filas que permite RLS
```

El repositorio filtra por propietario y, además, la conexión actúa como ese usuario. Si una consulta olvida el filtro, RLS devuelve cero filas.
