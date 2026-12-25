# 7. iPhone sin cuenta de pago

Con un Apple ID gratuito se puede instalar la app desde Xcode, con límites de Apple: **caduca a los 7 días**, hasta 3 dispositivos y 3 apps por dispositivo. No hay TestFlight.

1. **Xcode → Settings → Accounts**: añade tu Apple ID. Aparecerá un equipo «Personal Team».
2. Conecta el iPhone y acepta **Confiar**. Activa **Ajustes → Privacidad y seguridad → Modo de desarrollador** y reinicia.
3. En `trailquest-mobile`: `pnpm ios --device` y elige tu iPhone.
4. Si falla la firma, abre `ios/TrailQuest.xcworkspace`, y en **Signing & Capabilities** elige tu Personal Team. Si el identificador está ocupado, avisa en el issue: se cambia en `app.json`, no en Xcode.
5. En el iPhone: **Ajustes → General → VPN y gestión de dispositivos**, confía en tu certificado.

A los 7 días repite el paso 3. Las carreras sin sincronizar se conservan si instalas encima; se pierden si borras la app.

## Ubicación

Elige **Al usar la app** y luego, en **Ajustes → TrailQuest → Ubicación**, **Siempre** y **Ubicación exacta**.

## Por comprobar en H2-02

No pude confirmar en la documentación de Apple si una cuenta gratuita admite el modo de ubicación en segundo plano. El prototipo técnico lo resuelve antes de construir sobre esa base. Las notificaciones push en iOS quedan fuera del alcance.
