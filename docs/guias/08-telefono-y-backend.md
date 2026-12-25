# 8. Teléfono conectado al backend local

El teléfono y la computadora deben estar en la misma red Wi-Fi.

1. Averigua la dirección de tu computadora: `ipconfig getifaddr en0`. Por ejemplo, `192.168.1.20`.
2. En el archivo de entorno de la app, cambia `localhost` y `127.0.0.1` por esa dirección en `EXPO_PUBLIC_API_URL` y `EXPO_PUBLIC_SUPABASE_URL`.
3. En el archivo de entorno del backend, cambia igual `SUPABASE_URL`: la dirección forma parte del token y debe coincidir en ambos lados.
4. Arranca todo:

   ```bash
   cd trailquest-backend && pnpm supabase start && pnpm start:dev
   cd trailquest-mobile && pnpm start
   ```

5. Desde el navegador del teléfono, abre `http://192.168.1.20:3000/api/v1/health`. Si no responde, revisa el firewall de macOS y que la red no aísle dispositivos.

En Android por USB hay otra opción, sin cambiar direcciones: `adb reverse tcp:3000 tcp:3000` y `adb reverse tcp:54321 tcp:54321`.

Al salir a correr perderás esta conexión, y está bien: la app guarda todo y sincroniza al volver. Es la prueba más importante del proyecto.
