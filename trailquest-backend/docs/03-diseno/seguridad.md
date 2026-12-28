# Seguridad del backend

## Barreras

1. **Token:** firma asimétrica verificada con las claves públicas de Supabase, más emisor, audiencia y expiración.
2. **Propietario:** toda consulta filtra por el usuario del token. Un recurso ajeno responde 404.
3. **RLS:** cada transacción cambia al rol `authenticated` con los claims del usuario antes de consultar, así que las políticas se aplican aunque falte el filtro. El rol con el que se conecta la API sí se las salta; por eso la conexión no sale de `database/` ([arquitectura](arquitectura.md#acceso-a-la-base)).
4. **Restricciones:** la base impide duplicados y saldos negativos aunque falle el código.

## Amenazas principales

| Amenaza | OWASP 2025 | Defensa | Paso |
|---|---|---|---|
| Leer actividades de otro usuario cambiando el ID | A01 | Filtro por propietario, RLS y pruebas con dos usuarios | H3-07 |
| Inventar un recorrido o su distancia | A06, A08 | El servidor recalcula todo y valida la trayectoria | H4-04 |
| Repetir una solicitud para ganar más puntos | A08 | Idempotencia y restricciones únicas | H5-06 |
| Canjear dos veces a la vez | A06 | Transacción con bloqueo de fila | H5-06 |
| Inyección SQL en consultas espaciales | A05 | SQL siempre parametrizado; se revisa en cada PR | H4-02 |
| Dependencia comprometida | A03 | Versiones fijas, scripts de instalación bloqueados, revisión en CI | H0-04 |
| Filtrar ubicaciones por los logs | A09 | Logs con lista de campos permitidos | H1-01 |
| Saturar la API | A02 | Límite por usuario e IP, y tamaño máximo de cuerpo | H1-04 |
| Mostrar detalles internos en un error | A10 | Formato único de error, sin trazas | H1-01 |

## Secretos

| Valor | Dónde vive | Quién lo lee |
|---|---|---|
| Contraseña de la base en línea | Render | La API en producción |
| Token de servidor de Mapbox | Render | El worker |
| Valores locales | `.env.example` | Cualquiera: son públicos de la instalación local |

La API no usa la clave secreta de Supabase. Si algún día hace falta, requiere un ADR.
