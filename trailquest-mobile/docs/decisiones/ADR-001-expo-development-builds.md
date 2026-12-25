# ADR-001: Development builds en lugar de Expo Go

**Estado:** aceptado

## Contexto

La app necesita ubicación en segundo plano, Mapbox y un servicio en primer plano en Android. Expo Go solo incluye sus propios módulos nativos.

## Alternativas

- **Expo Go:** inmediato, pero no admite ubicación en segundo plano ni Mapbox.
- **React Native sin Expo:** control total del código nativo, a cambio de mantener dos proyectos nativos.
- **Expo con development builds.**

## Decisión

La tercera. Los proyectos nativos se generan desde `app.json` y no se versionan.

## Consecuencias

- Añadir un módulo nativo obliga a recompilar e instalar de nuevo.
- La configuración nativa es declarativa y se revisa en un PR.
- Un ajuste que `app.json` no cubra se hace con un config plugin, nunca editando `android/` o `ios/`.
