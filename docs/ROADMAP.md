# Roadmap

Orden y estado de todo el desarrollo. Es la fuente que usan tanto las personas como el flujo automático, así que cada línea respeta este formato:

`- [ ] **ID** · Título · área · PRD secciones · quién · requiere IDs`

- **Área**: `backend`, `mobile` o `ambos`.
- **Quién**: `sonnet` u `opus` (modelo que implementa) o `tú` (lo hace el dueño del proyecto).
- **PRD**: secciones de [PRD.md](PRD.md). «Continúa con 7.3» significa: busca la línea que contiene `7.3`.

Un paso se marca con `node scripts/roadmap.mjs complete ID` dentro del mismo PR que lo termina. Para consultar: `node scripts/roadmap.mjs status`, `next` o `find 7.3`.

El flujo avanza en orden, un paso a la vez. Se detiene en los pasos marcados `tú` y al terminar cada hito.

## H0. Preparación

- [x] **H0-01** · Privacidad: reglas, hooks y escaneo de secretos · ambos · PRD 9.1, 9.2 · opus · requiere nada
- [x] **H0-02** · Tipado estricto, lint, formato y pruebas base · ambos · PRD 4.1, 8.1 · opus · requiere nada
- [x] **H0-03** · PRD público, roadmap, documentos de las fases 1 a 3 y guías · ambos · PRD 13 · opus · requiere nada
- [x] **H0-04** · Integración continua y flujos de Claude en GitHub · ambos · PRD 10 · opus · requiere H0-02
- [x] **H0-05** · Aprobar identidad visual y maquetas · mobile · PRD 3 · tú · requiere H0-03
- [x] **H0-06** · Cuentas, repositorio público y rama protegida · ambos · PRD 9.2 · tú · requiere H0-04
- [x] **H0-07** · Prueba de humo del ciclo autónomo completo · ambos · PRD 12 · tú · requiere H0-06

## H1. Base

- [x] **H1-01** · Configuración tipada, errores, logs sin datos sensibles y health · backend · PRD 8.1, 8.2 · sonnet · requiere H0-07
- [ ] **H1-02** · Supabase local, PostGIS, Drizzle, perfiles y RLS · backend · PRD 8.3, 8.4 · sonnet · requiere H1-01
- [ ] **H1-03** · Validación del token de Supabase y perfil propio · backend · PRD 9.2 · sonnet · requiere H1-02
- [ ] **H1-04** · Rate limiting, cabeceras de seguridad y CORS · backend · PRD 9.2 · sonnet · requiere H1-03
- [ ] **H1-05** · Contrato OpenAPI y cliente tipado generado · ambos · PRD 8.5 · sonnet · requiere H1-03
- [ ] **H1-06** · Tokens de diseño, tema claro y oscuro, español e inglés · mobile · PRD 3 · sonnet · requiere H0-05
- [ ] **H1-07** · Átomos y moléculas del sistema de diseño · mobile · PRD 3, 4.3 · sonnet · requiere H1-06
- [ ] **H1-08** · Navegación de cinco secciones y rutas protegidas · mobile · PRD 3.1 · sonnet · requiere H1-07
- [ ] **H1-09** · Registro, inicio de sesión y recuperación de contraseña · mobile · PRD M01, 9.1 · sonnet · requiere H1-03, H1-08
- [ ] **H1-10** · Cliente API, caché de servidor y manejo de errores · mobile · PRD 4.1 · sonnet · requiere H1-05, H1-09
- [ ] **H1-11** · Flujos Maestro de acceso y navegación en CI · mobile · PRD 12 · sonnet · requiere H1-09
- [ ] **H1-12** · Instalar la app de desarrollo en Android e iPhone · mobile · PRD 15 · tú · requiere H1-11

## H2. Motor GPS

- [ ] **H2-01** · Prototipo técnico: ubicación, pantalla bloqueada y SQLite · mobile · PRD 15 · opus · requiere H1-12
- [ ] **H2-02** · Probar el prototipo en Android e iPhone físicos · mobile · PRD 15 · tú · requiere H2-01
- [ ] **H2-03** · Máquina de estados de la actividad · mobile · PRD 5.1 · opus · requiere H2-01
- [ ] **H2-04** · Procesamiento de puntos, distancia y métricas · mobile · PRD 5.2, 5.3 · opus · requiere H2-03
- [ ] **H2-05** · Simulador de trayectorias · mobile · PRD 12.1 · sonnet · requiere H2-04
- [ ] **H2-06** · Tablas locales y repositorios SQLite · mobile · PRD 6.2 · sonnet · requiere H2-04
- [ ] **H2-07** · Permisos, consentimiento y tarea de ubicación en segundo plano · mobile · PRD 5, 9.1, 9.4 · opus · requiere H2-02, H2-06
- [ ] **H2-08** · Mapa y pantalla de actividad en curso · mobile · PRD 3.1, M02 · sonnet · requiere H2-07
- [ ] **H2-09** · Pausar, reanudar, finalizar y resumen · mobile · PRD M02 · sonnet · requiere H2-08
- [ ] **H2-10** · Recuperación de sesiones interrumpidas · mobile · PRD 5.5 · opus · requiere H2-09
- [ ] **H2-11** · Captura adaptativa y modo de batería · mobile · PRD 5.4 · sonnet · requiere H2-09
- [ ] **H2-12** · Historial local y detalle de actividad · mobile · PRD M09 · sonnet · requiere H2-09
- [ ] **H2-13** · Salir a correr con la app en ambos teléfonos · mobile · PRD 11 · tú · requiere H2-10, H2-11, H2-12

## H3. Offline y sincronización

- [ ] **H3-01** · Actividades en el servidor con operaciones idempotentes · backend · PRD 8.3, 8.5 · sonnet · requiere H1-05
- [ ] **H3-02** · Recepción de puntos por lotes sin duplicados · backend · PRD 6.3 · opus · requiere H3-01
- [ ] **H3-03** · Cola de sincronización persistente · mobile · PRD 6, 6.1, 6.2 · sonnet · requiere H2-06
- [ ] **H3-04** · Motor de sincronización: lotes, reintentos y reanudación · mobile · PRD 6.3, M04 · opus · requiere H3-02, H3-03
- [ ] **H3-05** · Estado de conexión y sincronización visible · mobile · PRD 3.1 · sonnet · requiere H3-04
- [ ] **H3-06** · Pruebas de cortes, reinicios y duplicados de punta a punta · ambos · PRD 11, 12 · opus · requiere H3-04
- [ ] **H3-07** · Pruebas de acceso entre usuarios y de RLS · backend · PRD 9.2 · sonnet · requiere H3-02

## V1. Versión 0.1 pública

- [ ] **V1-01** · Cuentas y secretos de la demo · ambos · PRD 9.2 · tú · requiere H3-07
- [ ] **V1-02** · Imagen Docker y despliegue de la API · backend · PRD 10 · sonnet · requiere V1-01
- [ ] **V1-03** · APK firmada en GitHub Releases · mobile · PRD 10 · sonnet · requiere V1-02
- [ ] **V1-04** · Reporte de errores en app y API · ambos · PRD 10 · sonnet · requiere V1-02
- [ ] **V1-05** · README en inglés con arquitectura, retos y resultados medidos · ambos · PRD 13.1 · opus · requiere V1-03
- [ ] **V1-06** · Grabar el video de demostración y publicar la v0.1 · ambos · PRD 16 · tú · requiere V1-04, V1-05

## H4. Motor geoespacial

- [ ] **H4-01** · Outbox, Redis y BullMQ · backend · PRD 8.6 · opus · requiere H3-02
- [ ] **H4-02** · Rutas y checkpoints con índices espaciales · backend · PRD 8.4 · sonnet · requiere H4-01
- [ ] **H4-03** · Explorar rutas cercanas y su detalle · mobile · PRD M03 · sonnet · requiere H4-02
- [ ] **H4-04** · Motor de validación de recorridos · backend · PRD 7.2 · opus · requiere H4-01
- [ ] **H4-05** · Validación de checkpoints en el servidor · backend · PRD 7.1 · opus · requiere H4-02, H4-04
- [ ] **H4-06** · Geofencing en la app · mobile · PRD 7.1, M05 · sonnet · requiere H4-05
- [ ] **H4-07** · Map Matching · backend · PRD 7.3 · opus · requiere H4-04
- [ ] **H4-08** · Comparar ruta planeada y ejecutada · ambos · PRD M06 · sonnet · requiere H4-03, H4-07
- [ ] **H4-09** · Prueba de campo con checkpoints reales · mobile · PRD 11 · tú · requiere H4-06, H4-08

## H5. Producto

- [ ] **H5-01** · Desafíos en el servidor · backend · PRD M07 · sonnet · requiere H4-05
- [ ] **H5-02** · Desafíos en la app · mobile · PRD M07 · sonnet · requiere H5-01
- [ ] **H5-03** · Equipos en el servidor · backend · PRD M07 · sonnet · requiere H5-01
- [ ] **H5-04** · Equipos en la app · mobile · PRD M07 · sonnet · requiere H5-03
- [ ] **H5-05** · Clasificaciones · ambos · PRD M07 · sonnet · requiere H5-03
- [ ] **H5-06** · Recompensas sin duplicados y auditadas · backend · PRD 9.3 · opus · requiere H4-05
- [ ] **H5-07** · Billetera, recompensas y canje · mobile · PRD M08 · sonnet · requiere H5-06
- [ ] **H5-08** · Perfil y estadísticas · ambos · PRD M09 · sonnet · requiere H3-04
- [ ] **H5-09** · Notificaciones · ambos · PRD M10 · sonnet · requiere H5-01, H5-06
- [ ] **H5-10** · Visibilidad, retención y borrado de datos · ambos · PRD 9.4 · sonnet · requiere H5-08

## H6. Endurecimiento y release

- [ ] **H6-01** · Auditoría de seguridad OWASP 2025 · ambos · PRD 9 · opus · requiere H5-10
- [ ] **H6-02** · Carga y rendimiento de API y consultas espaciales · backend · PRD 12 · sonnet · requiere H5-05
- [ ] **H6-03** · Medir batería en teléfonos físicos · mobile · PRD 5.4, 12 · tú · requiere H2-11
- [ ] **H6-04** · Interrupciones: llamadas, reinicio y falta de espacio · mobile · PRD 12 · sonnet · requiere H3-06
- [ ] **H6-05** · Accesibilidad · mobile · PRD 3 · sonnet · requiere H5-07
- [ ] **H6-06** · Build de iOS verificada en simulador · mobile · PRD 11 · sonnet · requiere H5-09
- [ ] **H6-07** · Evidencias y documentación final · ambos · PRD 13.3 · opus · requiere H6-01, H6-02, H6-04, H6-05, H6-06
- [ ] **H6-08** · Publicar la versión 1.0 · ambos · PRD 17 · tú · requiere H6-03, H6-07
