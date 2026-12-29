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

## Sesión

**Hay sesión si hay una guardada en el almacenamiento seguro.** Que el servidor no responda no la termina. Ver [ADR-015](../decisiones/ADR-015-sesion-y-enlaces-de-correo.md).

### Al abrir la app

```mermaid
flowchart TD
  a[Abrir] --> b{¿Hay sesión guardada?}
  b -- no --> w[Bienvenida]
  b -- sí --> c[Entrar ya, sin esperar a la red]
  c --> d{¿El token vence pronto?}
  d -- no --> fin[Seguir]
  d -- sí --> e[Renovar]
  e -- token nuevo --> f[Guardarlo] --> fin
  e -- sin red, 429, 5xx o una página que no es de Auth --> g[Conservar la sesión y reintentar] --> d
  e -- Auth la rechaza: revocada o vencida --> h[Borrarla] --> w
```

La renovación solo corre con la app delante, o cuando alguien pide el token para llamar a la API.

### Registro y recuperación

```mermaid
sequenceDiagram
  participant P as Persona
  participant A as App
  participant S as Supabase Auth
  P->>A: Correo (y contraseña si se registra)
  A->>A: Guarda un secreto PKCE nuevo
  A->>S: Registro o recuperación
  S-->>A: Misma respuesta, exista o no la cuenta
  A-->>P: «Revisa tu correo»
  S-->>P: Correo con enlace
  P->>S: Abre el enlace
  S-->>A: trailquest://…?code=…
  A->>S: Código y secreto
  S-->>A: Sesión
  alt Registro
    A-->>P: Dentro de la app
  else Recuperación
    A-->>P: Pantalla de contraseña nueva
  end
```

- Confirmar el correo abre `/sign-in`; recuperar la contraseña, `/reset-password`, que se ve con o sin sesión.
- Un enlace de recuperación vencido, usado o abierto en otro teléfono lo dice. Sin sesión, ofrece pedir otro. Con sesión, explica que antes hay que cerrarla y ofrece hacerlo ahí mismo, con el [aviso](#cerrar-sesión) de carreras sin sincronizar; después ofrece pedir otro.
- Un enlace de confirmación que falla lleva a iniciar sesión. Auth responde lo mismo si venció que si ya se usó, así que la pantalla explica las dos salidas:
  - Usado, o abierto en otro teléfono: el correo ya está confirmado y basta entrar con la contraseña.
  - Vencido: el correo sigue sin confirmar. Crear la cuenta otra vez con el mismo correo envía otro enlace. La contraseña que vale es la del primer registro.
- El enlace de recuperación inicia sesión. Si se sale sin cambiar la contraseña, la sesión queda abierta y la contraseña anterior sigue valiendo.
- Durante un minuto, pedir otra vez el mismo correo no envía nada y muestra lo mismo.

### Cerrar sesión

```mermaid
flowchart TD
  a[Cerrar sesión] --> b{¿Hay carreras sin sincronizar?}
  b -- sí, o no se sabe --> c{Aviso: se quedan en el teléfono}
  c -- cancelar --> fin[Seguir dentro]
  c -- cerrar de todos modos --> d
  b -- no --> d[Borrar la sesión del teléfono]
  d --> e[Bienvenida]
  d -. sin esperar .-> f[Revocarla en el servidor]
```

Cerrar sesión **nunca borra carreras**. Hasta H2-06 no puede haber ninguna: [`countUnsyncedActivities`](../../src/features/activity/application/unsynced-activities.ts) responde cero y ese paso la implementa. También ahí las carreras deben guardar de quién son, para que otra cuenta en el mismo teléfono no las vea ni las envíe.

### Qué se dice y qué no

| Situación | Lo que se ve |
|---|---|
| Correo desconocido o contraseña mala | «Correo o contraseña incorrectos» |
| Contraseña correcta, correo sin confirmar | Que confirme su correo y cómo recibir otro enlace |
| Registro con un correo nuevo o ya registrado | «Revisa tu correo» |
| Recuperación, exista o no la cuenta | «Si hay una cuenta con ese correo…» |
