# Seguridad del backend

## Barreras

1. **Token:** firma asimétrica verificada con las claves públicas de Supabase, más emisor, audiencia y expiración.
2. **Propietario:** toda consulta filtra por el usuario del token. Un recurso ajeno responde 404.
3. **RLS:** cada transacción cambia al rol `authenticated` con los claims del usuario antes de consultar, así que las políticas se aplican aunque falte el filtro. El rol con el que se conecta la API sí se las salta; por eso la conexión no sale de `database/` ([arquitectura](arquitectura.md#acceso-a-la-base)).
4. **Restricciones:** la base impide duplicados y saldos negativos aunque falle el código.

## Verificación del token

El guard de [`@nestjs/authentication`](https://docs.nestjs.com/security/authentication.md) es global: **toda ruta exige token** salvo las marcadas con `@Public()`, que hoy son las dos de `health`. Las reglas están en [`src/auth/`](../../src/auth) ([ADR-009](../decisiones/ADR-009-supabase-auth-jwks.md)).

| Se comprueba | Regla |
|---|---|
| Algoritmo | Solo `ES256` o `RS256`. `none` y los de secreto compartido se rechazan |
| Firma | Con la clave pública del `kid`, tomada de `SUPABASE_URL/auth/v1/.well-known/jwks.json` |
| Emisor | Exactamente `SUPABASE_URL/auth/v1` |
| Audiencia | `authenticated` |
| Expiración | `exp` es obligatorio; se toleran 30 s de diferencia entre relojes |
| Usuario | `sub` debe ser un UUID |

**Caché de claves.** Se renueva a los 9 minutos y ante un `kid` desconocido, esto último como mucho una vez cada 30 segundos, así que los tokens inventados no llegan a Supabase. Una clave nueva puede tardar esos 30 segundos en aceptarse. Ninguna clave se usa pasados 10 minutos desde su descarga: si Supabase no responde para entonces, la API contesta 503 y no 401, para que la app no cierre una sesión que puede ser válida.

**`user_metadata`** lo escribe el propio usuario. Se elimina de los claims antes de que lleguen a la aplicación o a las políticas, así que no puede decidir nada. El nombre, el idioma y las unidades salen de `public.profiles`.

**Dirección de las claves.** Quien las sirve decide qué tokens valen: `SUPABASE_URL` debe ser `https`; `http` solo se admite hacia la propia máquina.

Un token sigue valiendo hasta que vence aunque la sesión se revoque o la cuenta se borre. Sin perfil, `users/me` responde 404.

## Límites contra el abuso

### Solicitudes por ventana

```mermaid
flowchart TB
  req[Solicitud] --> ip{¿Queda cupo para la IP?}
  ip -- no --> r429[429 con Retry-After]
  ip -- "sí, se descuenta" --> token{¿Token aceptado?}
  token -- "ruta pública o token rechazado" --> porip[Cuenta para la IP]
  token -- sí --> devolver[Se devuelve el cupo a la IP]
  devolver --> usuario{¿Queda cupo para el usuario?}
  usuario -- no --> r429
  usuario -- sí --> handler[Controlador]
```

| Límite | Variable | Por defecto |
|---|---|---|
| Duración de la ventana, en segundos | `RATE_LIMIT_WINDOW_SECONDS` | 60 |
| Solicitudes por usuario autenticado | `RATE_LIMIT_PER_USER` | 300 |
| Solicitudes por IP sin usuario | `RATE_LIMIT_PER_IP` | 120 |

- El límite por IP es un middleware: corre antes de leer el cuerpo y de verificar la firma. El de usuario es un guard de un módulo importado **después** de `AuthModule`, porque los guards globales corren en el orden de sus módulos.
- Una solicitud autenticada no gasta el cupo de la IP: en redes móviles muchas personas comparten dirección. Aun así, si el tráfico anónimo de una IP agota su cupo, también se rechazan las autenticadas que llegan desde ella hasta que acabe la ventana.
- Una dirección IPv6 se cuenta por su `/64`, que es lo que recibe un solo cliente.
- `Retry-After` son los segundos que faltan para la siguiente ventana. La app lo usará para reintentar.
- Las rutas de salud también cuentan: el valor por defecto deja margen para las consultas de la plataforma.
- Las ventanas son fijas: justo en el cambio de ventana puede pasar hasta el doble del límite.
- Los contadores viven en la memoria del proceso: se pierden al reiniciar y cada instancia lleva los suyos. Con más de una hará falta un almacén compartido.

Se escribió en [`src/security/`](../../src/security) en lugar de usar [`@nestjs/throttler`](https://docs.nestjs.com/security/rate-limiting.md), porque el paquete no se pudo instalar al hacer H1-04. Adoptarlo después cambia solo esa carpeta y su montaje en `configure-app.ts`.

### IP de quien llama

La cabecera `X-Forwarded-For` la puede escribir cualquiera, así que por defecto se ignora. `TRUST_PROXY` dice en qué proxies confiar: cuántos hay delante de la API (`1`) o sus direcciones (`loopback`, `10.0.0.0/8`), separadas por comas. No existe la opción de confiar en todos.

**En producción hay que configurarla.** Detrás de un proxy y con `0`, todas las solicitudes anónimas comparten la IP del proxy y, por tanto, un solo cupo. Un número de saltos mayor que el real permite falsear la IP.

### Tamaño del cuerpo

| Cuerpo | Variable | Por defecto |
|---|---|---|
| Cualquier solicitud | `BODY_LIMIT_BYTES` | 100 KiB |
| `POST /api/v1/activities/:id/points/batch` | `POINT_BATCH_BODY_LIMIT_BYTES` | 1 MiB |

Al pasarse se responde 413. El límite se aplica al cuerpo ya descomprimido.

## Cabeceras y CORS

`app.useSecurityHeaders()` de Nest pone en toda respuesta las mismas cabeceras que helmet (CSP, HSTS, `nosniff`, `X-Frame-Options`, `Referrer-Policy` y `Cross-Origin-Resource-Policy`, entre otras) y quita `X-Powered-By`.

CORS no se activa: la app nativa no lo necesita, y así el navegador no deja que una página de otro origen lea las respuestas. Si alguna vez hay un cliente web, se permitirán solo sus orígenes.

## Pruebas de los límites

| Qué se comprueba | Prueba |
|---|---|
| Límite por usuario y por IP, token rechazado, `Retry-After` y proxy de confianza | [`rate-limit.e2e-spec.ts`](../../test/rate-limit.e2e-spec.ts) |
| Cuerpo demasiado grande, límite de los lotes, cabeceras y CORS | [`security.e2e-spec.ts`](../../test/security.e2e-spec.ts) |
| Ventanas y agrupación de direcciones | [`fixed-window.spec.ts`](../../src/security/fixed-window.spec.ts), [`address-key.spec.ts`](../../src/security/address-key.spec.ts) |

## Amenazas principales

| Amenaza | OWASP 2025 | Defensa | Paso |
|---|---|---|---|
| Entrar con un token falso, vencido o de otro proyecto | A07 | Verificación anterior, con [pruebas](../../test/auth.e2e-spec.ts) | H1-03 |
| Leer actividades de otro usuario cambiando el ID | A01 | Filtro por propietario, RLS y pruebas con dos usuarios | H3-07 |
| Inventar un recorrido o su distancia | A06, A08 | El servidor recalcula todo y valida la trayectoria | H4-04 |
| Repetir una solicitud para ganar más puntos | A08 | Idempotencia y restricciones únicas | H5-06 |
| Canjear dos veces a la vez | A06 | Transacción con bloqueo de fila | H5-06 |
| Inyección SQL en consultas espaciales | A05 | SQL siempre parametrizado; se revisa en cada PR | H4-02 |
| Dependencia comprometida | A03 | Versiones fijas, scripts de instalación bloqueados, revisión en CI | H0-04 |
| Filtrar ubicaciones por los logs | A09 | Logs con lista de campos permitidos | H1-01 |
| Saturar la API | A02 | Límite por usuario e IP, y tamaño máximo de cuerpo | H1-04 |
| Mostrar detalles internos en un error | A10 | Formato único de error, sin trazas | H1-01 |

## Secretos

| Valor | Dónde vive | Quién lo lee |
|---|---|---|
| Contraseña de la base en línea | Render | La API en producción |
| Token de servidor de Mapbox | Render | El worker |
| Valores locales | `.env.example` | Cualquiera: son públicos de la instalación local |

La API no usa la clave secreta de Supabase. Si algún día hace falta, requiere un ADR.
