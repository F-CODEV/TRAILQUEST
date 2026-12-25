# Guías

Lo que solo puede hacer el dueño del proyecto: crear cuentas, guardar claves y probar en teléfonos. Lo demás lo hace el flujo automático.

| Guía | Cuándo se necesita |
|---|---|
| [1. GitHub](01-github.md) | Antes de empezar (H0-06) |
| [2. Trabajar desde el celular](02-desde-el-celular.md) | Siempre |
| [3. Preparar la computadora](03-computadora.md) | Para probar en local |
| [4. Supabase](04-supabase.md) | Local en H1-02; en línea en V1-01 |
| [5. Mapbox](05-mapbox.md) | Antes de H2-08 |
| [6. Teléfono Android](06-android.md) | H1-12 |
| [7. iPhone sin cuenta de pago](07-iphone.md) | H1-12 |
| [8. Teléfono conectado al backend local](08-telefono-y-backend.md) | Desde H1-12 |
| [9. Maestro](09-maestro.md) | Para correr los flujos en local |
| [10. Prueba de carrera](10-prueba-de-carrera.md) | H2-02, H2-13 y H4-09 |
| [11. Demo en línea](11-demo.md) | V1-01 |
| [12. Prueba de humo](12-prueba-de-humo.md) | H0-07 |

## Dónde va cada clave

| Clave | Dónde se guarda | ¿Es secreta? |
|---|---|---|
| Token de Claude | Secreto `CLAUDE_CODE_OAUTH_TOKEN` del repositorio | Sí |
| Token público de Mapbox (`pk.`) | Archivo de entorno de la app | No, pero se limita su uso |
| Token de servidor de Mapbox | Archivo de entorno del backend y Render | Sí |
| Clave publicable de Supabase (`sb_publishable_`) | Archivo de entorno de la app | No |
| Clave secreta de Supabase (`sb_secret_`) | En ningún lado: el proyecto no la usa | Sí |
| Contraseña de la base en línea | Render | Sí |
| Firma de Android | EAS | Sí |

Nunca pegues una clave en un issue, un PR, un comentario o un mensaje a Claude. Si ocurre, anúlala en el servicio que la emitió; borrar el mensaje no basta.
