# 8. Teléfono conectado al backend local

El teléfono y la computadora deben estar en la misma red Wi-Fi.

1. Averigua la dirección de tu computadora: `ipconfig getifaddr en0`. Por ejemplo, `192.168.1.20`.
2. En el archivo de entorno de la app, cambia `localhost` y `127.0.0.1` por esa dirección en `EXPO_PUBLIC_API_URL` y `EXPO_PUBLIC_SUPABASE_URL`.
3. En el archivo de entorno del backend, deja `SUPABASE_URL` en `http://127.0.0.1:54321`: la API corre en la misma computadora que Supabase y solo la app necesita la dirección de red. El token que la app obtiene por esa dirección lleva el mismo emisor (`http://127.0.0.1:54321/auth/v1`), así que la API lo acepta. Con `http://`, la API solo admite direcciones de la propia computadora.
4. Arranca todo:

   ```bash
   cd trailquest-backend && pnpm supabase start && pnpm start:dev
   cd trailquest-mobile && pnpm start
   ```

5. Desde el navegador del teléfono, abre `http://192.168.1.20:3000/api/v1/health`. Si no responde, revisa el firewall de macOS y que la red no aísle dispositivos.

En Android por USB hay otra opción, sin cambiar direcciones: `adb reverse tcp:3000 tcp:3000` y `adb reverse tcp:54321 tcp:54321`.

## Enlaces de los correos

Los correos de registro y de recuperación quedan en el buzón local, y su enlace apunta a `127.0.0.1:54321`. Ábrelo en el navegador **del mismo teléfono** que lo pidió: en otro no funciona.

- **Android por USB:** `adb reverse tcp:54321 tcp:54321` y `adb reverse tcp:54324 tcp:54324`, y abre `http://127.0.0.1:54324` en el teléfono. Sirve igual para un emulador.
- **iPhone por Wi-Fi:** abre `http://192.168.1.20:54324`, copia el enlace, cambia `127.0.0.1` por la dirección de tu computadora y ábrelo.

Al salir a correr perderás esta conexión, y está bien: la app guarda todo y sincroniza al volver. Es la prueba más importante del proyecto.
