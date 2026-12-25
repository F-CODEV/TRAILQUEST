# ADR-009: Supabase Auth, verificado con JWKS

**Estado:** aceptado. Sustituye los endpoints de autenticación de la versión 1.0 del PRD.

## Contexto

La versión inicial proponía implementar en NestJS el registro, el inicio de sesión, los refresh tokens rotativos y la revocación. El proyecto usa Supabase, que ya ofrece todo eso.

## Alternativas

- **Autenticación propia:** control total, a cambio de mantener código sensible que no distingue al producto.
- **La app habla directo con Supabase para todo:** menos código, pero las reglas de negocio quedan repartidas entre políticas SQL y la API.
- **Supabase Auth para identidad y NestJS para lo demás.**

## Decisión

La tercera. La app obtiene su sesión de Supabase y envía el token de acceso. La API lo verifica localmente con las claves públicas de `/auth/v1/.well-known/jwks.json`: firma asimétrica, emisor, audiencia `authenticated` y expiración.

No se usa el secreto compartido heredado, que Supabase desaconseja: quien lo tuviera podría fabricar tokens.

La conexión a la base actúa con el rol `authenticated` y los claims del usuario dentro de cada transacción, para que RLS sea una segunda barrera real.

## Consecuencias

- La API no guarda contraseñas ni refresh tokens.
- Una sesión revocada sigue siendo válida hasta que vence su token de acceso; por eso su duración es corta.
- Las claves se guardan en caché 10 minutos como máximo, para aceptar una rotación.
- El servicio de correo incluido en Supabase solo escribe a miembros del proyecto. La demo necesita un SMTP propio.
