# Flujos

## De un punto GPS a la pantalla

```mermaid
flowchart TD
  a[Llega un lote de ubicaciones] --> b{¿Hay sesión en RECORDING?}
  b -- no --> z[Ignorar y detener la tarea]
  b -- sí --> c{¿Coordenadas y hora válidas?}
  c -- no --> r[Guardar con motivo]
  c -- sí --> d{¿Repetido?}
  d -- sí --> z2[Ignorar]
  d -- no --> e{¿Precisión suficiente?}
  e -- no --> r
  e -- sí --> f{¿Velocidad posible desde el anterior?}
  f -- no --> r
  f -- sí --> g[Sumar distancia y tiempo]
  g --> h[Guardar punto y métricas en una transacción]
  r --> h
  h --> i[La pantalla lee SQLite]
```

## Sincronización

```mermaid
flowchart TD
  a[Finalizar, recuperar conexión o abrir la app] --> b{¿Hay algo pendiente y ya toca?}
  b -- no --> fin[Terminar]
  b -- sí --> c[Marcar en proceso]
  c --> d[Enviar el siguiente lote con su clave]
  d --> e{Respuesta}
  e -- aceptado --> f[Marcar lote confirmado]
  f --> g{¿Quedan lotes?}
  g -- sí --> d
  g -- no --> h[Finalizar en el servidor]
  h -- faltan rangos --> d
  h -- correcto --> i[Marcar sincronizada] --> b
  e -- sin red, 429 o 5xx --> j[Programar reintento con espera creciente y variación aleatoria] --> fin
  e -- 401 --> k[Renovar sesión] --> d
  e -- otro 4xx --> l[Marcar error definitivo y mostrarlo] --> b
```

Al abrir la app, lo que quedó «en proceso» vuelve a «pendiente»: nadie más lo está enviando. La clave del lote no cambia, así que repetirlo es inofensivo.
