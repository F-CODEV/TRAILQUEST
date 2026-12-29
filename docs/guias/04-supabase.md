# 4. Supabase

## Local (desde H1-02)

No necesita cuenta. Corre en Docker (debe estar abierto) con datos que puedes borrar sin miedo.

```bash
cd trailquest-backend
pnpm supabase start      # la primera vez descarga las imágenes
pnpm supabase status     # direcciones y claves locales
pnpm supabase db reset   # borra todo y aplica las migraciones
pnpm supabase test db    # pruebas de las políticas (pgTAP)
pnpm supabase stop
```

`pnpm run ci` hace lo mismo que GitHub: **borra la base local**, corre las pruebas y detiene Supabase.

El panel queda en `http://127.0.0.1:54323`. Los correos de registro no se envían: se leen en el buzón local que muestra `status` (`http://127.0.0.1:54324`). Para entrar con una cuenta nueva hay que abrir el enlace de ese correo **en el mismo dispositivo** que la creó ([guía 8](08-telefono-y-backend.md)).

La app necesita, en su archivo de entorno, `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (la clave `sb_publishable_` que muestra `status`; nunca la secreta).

## En línea (V1-01)

1. En [supabase.com](https://supabase.com/dashboard) usa el proyecto que ya tienes o crea uno en la región más cercana a quien lo probará. Guarda la contraseña de la base en tu gestor de contraseñas.
2. **Authentication → JWT Keys:** confirma que la clave activa es asimétrica (ES256). Si aparece el secreto heredado, usa **Migrate JWT secret** y luego **Rotate keys**.
3. **Integrations → Data API:** desactiva **Enable Data API**. La app usa la API de NestJS, así que esa puerta sobra.
4. **Authentication → URL Configuration:** pon `trailquest://sign-in` como **Site URL** y añade `trailquest://**` a las direcciones de retorno. Sin esto, los enlaces de los correos no abren la app.
   En **Authentication → Sign In / Providers**, deja activado **Confirm email**, desactivado el acceso por teléfono y la longitud mínima de contraseña en 8. Luego abre `https://<proyecto>.supabase.co/auth/v1/settings?apikey=<clave publicable>` y confirma que `mailer_autoconfirm` y `phone_autoconfirm` son `false`: con cualquiera en `true`, el registro revela qué correos tienen cuenta. Si `phone_autoconfirm` sale `true`, desactiva la confirmación automática en el proveedor de teléfono.
5. **Authentication → SMTP Settings:** configura tu servicio de correo. Sin él, Supabase solo escribe a miembros del proyecto, dos veces por hora.
6. Aplica las migraciones desde tu terminal, no a través de Claude:

   ```bash
   pnpm supabase login
   pnpm supabase link
   pnpm supabase db push
   ```

Límites del plan gratis: 500 MB de base de datos, dos proyectos activos, sin copias automáticas y pausa tras una semana sin uso.

## El MCP de Supabase

El tuyo ya es de solo lectura y está limitado a un proyecto. Para reducir más su alcance, en `trailquest-backend/.mcp.json` deja `features=docs,database,debugging`; hoy incluye también `account`, `branching` y `functions`, que no se usan. Ese archivo no se sube al repositorio.
