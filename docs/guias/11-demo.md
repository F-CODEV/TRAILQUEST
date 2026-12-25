# 11. Demo en línea

Se usa en V1-01, para que otra persona pruebe la app sin tu computadora. Claude deja listo el código; tú creas las cuentas y guardas las claves.

1. **Supabase:** completa la sección «En línea» de la [guía 4](04-supabase.md).
2. **Correo:** crea una cuenta en un servicio SMTP con plan gratis y copia sus datos en Supabase. Necesitarás verificar un remitente o un dominio.
3. **Render:** en [render.com](https://render.com), conecta el repositorio y crea un **Blueprint**. Leerá el archivo que añade V1-02 y pedirá los valores marcados como secretos. Escríbelos allí:

   | Variable | De dónde sale |
   |---|---|
   | `DATABASE_URL` | Supabase → Connect → **Session pooler**, puerto 5432 |
   | `SUPABASE_URL` | Supabase → Project Settings |

4. **Sentry:** crea un proyecto para React Native y otro para Node. Los DSN no son secretos, pero van como variables.
5. **Expo:** crea una cuenta en [expo.dev](https://expo.dev). El plan gratis indica 15 builds de Android y 15 de iOS. Genera un token y guárdalo como `EXPO_TOKEN` en el entorno `release` de GitHub (**Settings → Environments**), con tu aprobación obligatoria. Los flujos de Claude no usan ese entorno.

Antes de una presentación, abre la dirección de la API un minuto antes: el plan gratis la duerme tras 15 minutos sin uso.
