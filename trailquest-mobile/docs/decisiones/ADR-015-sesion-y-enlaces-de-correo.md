# ADR-015: Sesión en almacenamiento seguro y enlaces de correo con PKCE

**Estado:** aceptado

## Contexto

La app entra con Supabase Auth ([ADR-009](../../../trailquest-backend/docs/decisiones/ADR-009-supabase-auth-jwks.md)). Los tokens solo pueden estar en el almacenamiento seguro, la app debe abrir sin Internet, el enlace de recuperación debe abrirla y ningún mensaje puede revelar quién tiene cuenta.

Lo comprobado contra Supabase local y la documentación de Expo:

- Una sesión ocupa unos 2,3 KB. Algunas versiones de iOS rechazan en `SecureStore` un valor de más de 2048 bytes.
- La librería borra una sesión vencida ante **cualquier** error de renovación que no sea de red, incluidos un límite de peticiones o la página de una red Wi-Fi que pide iniciar sesión.
- El enlace de un correo queda unido a la **última** petición de ese correo, también si el servidor la rechazó por llegar demasiado pronto: el enlace ya enviado deja de funcionar.
- React Native no trae WebCrypto. Sin él, la librería genera el secreto de PKCE con `Math.random` y lo envía sin resumir.

## Alternativas

**Dónde guardar la sesión:**

- **Cifrarla y guardar el texto cifrado en SQLite**, con la clave en `SecureStore`: es lo que sugiere Supabase. Añade código de cifrado y deja los tokens fuera del almacenamiento seguro.
- **Separar el usuario de los tokens** (`userStorage` de la librería): es experimental y el correo quedaría en otro sitio.
- **Partirla en varias entradas de `SecureStore`.**

**Cómo vuelve un enlace a la app:**

- **Flujo implícito:** los tokens viajan en el enlace. Cualquiera puede fabricar un enlace que meta a otra persona en una cuenta ajena.
- **PKCE:** el enlace trae un código que solo sirve con un secreto guardado en el teléfono que lo pidió.

## Decisión

- Solo [`@supabase/auth-js`](https://github.com/supabase/auth-js), no `supabase-js`: la app no usa la Data API, Realtime ni Storage.
- La sesión se [parte en entradas](../../src/features/auth/infrastructure/secure-session-storage.ts) de 2048 bytes como máximo. Hay dos ranuras y una cabecera que dice cuál vale, así que una escritura a medias no estropea la anterior. Se puede leer con la pantalla bloqueada y no viaja a otro teléfono en una copia de seguridad.
- **Hay sesión si hay algo guardado**, no si se pudo renovar. Solo la termina una respuesta del servidor de Auth que la rechace; [lo demás](../../src/features/auth/infrastructure/refresh-guard.ts) cuenta como falta de conexión.
- Cerrar sesión borra primero lo local, sin esperar a la red, y después intenta revocarla en el servidor.
- PKCE con identificador de flujo en cada enlace, y [`expo-crypto`](../../src/core/crypto/web-crypto.ts) para el azar y SHA-256.
- Durante un minuto no se repite la petición de un correo: se responde como la primera vez.
- No hay una operación para reenviar la confirmación: repetir el registro de una cuenta sin confirmar envía otro enlace y conserva la primera contraseña (comprobado contra Supabase local). Las pantallas lo explican.
- Supabase exige confirmar el correo, y también el teléfono aunque no se use: sin lo segundo, responde «ya registrado» a un registro repetido. La app trata igual un correo nuevo y uno registrado.

## Consecuencias

- El enlace solo funciona en el teléfono que lo pidió, y una sola vez. Si la comprobación falla por falta de red, hay que pedir otro.
- Si se cierra la app y se pide otro correo antes de un minuto, el primer enlace deja de funcionar.
- Cambiar el formato guardado obliga a migrarlo, o todos vuelven a iniciar sesión.
- En iOS el llavero puede sobrevivir a desinstalar la app: al reinstalar podría seguir la sesión.
- El identificador de flujo es una opción experimental de la librería; una prueba comprueba que llega en los enlaces.
- Sin conexión, una sesión revocada sigue abriendo la app hasta que se pueda preguntar al servidor.
