# 5. Mapbox

1. Crea una cuenta en [mapbox.com](https://account.mapbox.com/). Si pide tarjeta, revisa antes los límites gratuitos: 25,000 usuarios mensuales en móvil y 100,000 solicitudes de Map Matching.
2. En **Tokens**, crea dos:

   | Token | Permisos | Dónde va |
   |---|---|---|
   | `trailquest-app` | Los públicos que vienen marcados | Archivo de entorno de la app, en `EXPO_PUBLIC_MAPBOX_TOKEN` |
   | `trailquest-server` | Los públicos que vienen marcados | Archivo de entorno del backend, desde H4-07 |

3. Dos tokens permiten anular uno sin afectar al otro. El de la app se puede extraer del APK: no le des permisos de escritura.
4. Para que CI muestre el mapa en los flujos Maestro, añade el token de la app en **Settings → Secrets and variables → Actions → Variables**, como `EXPO_PUBLIC_MAPBOX_TOKEN`.

No uses tokens que empiezan por `sk.`: la instalación actual no los necesita.
