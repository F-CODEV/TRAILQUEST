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
