# Requisitos y trazabilidad de la app

## Objetivo

Registrar una carrera de principio a fin sin perder datos: con la pantalla bloqueada, sin Internet y aunque la app se interrumpa.

## Alcance

Android e iOS, en español e inglés, con las cinco secciones del PRD 3. Quedan fuera relojes, sensores externos, realidad aumentada y web.

## Requisitos no funcionales

| ID | Requisito | Cómo se comprueba |
|---|---|---|
| RNF-10 | Cero pérdida de puntos ya guardados | Prueba que mata el proceso durante la captura |
| RNF-11 | Iniciar, pausar, finalizar y consultar funcionan sin Internet | Flujo Maestro en modo avión (Android) |
| RNF-12 | Cobertura de la lógica de dominio de al menos 85% | Umbral en CI |
| RNF-13 | El consumo de batería se mide, no se supone | Medición en teléfono físico (H6-03) |
| RNF-14 | Controles de al menos 48 dp y etiquetas para lector de pantalla | Pruebas de componentes y revisión H6-05 |
| RNF-15 | Los tokens de sesión viven en almacenamiento seguro | [Pruebas del adaptador](../../src/features/auth/infrastructure/secure-session-storage.test.ts) y del [inicio de sesión](../../src/features/auth/infrastructure/supabase-auth.test.ts) |

## Límites de plataforma aceptados

- Si el usuario cierra la app, el sistema detiene el seguimiento. La app ofrece recuperar la sesión al volver.
- Algunos fabricantes de Android detienen procesos para ahorrar batería. La app lo advierte y explica cómo permitirlo.
- Sin cuenta de pago de Apple, la app instalada en iPhone caduca a los 7 días y no se prueban notificaciones push en iOS.

## Trazabilidad

| Historia | Caso de uso | Pasos | Pruebas |
|---|---|---|---|
| US-01 Registrar recorrido | CU-10 | H2-03, H2-04, H2-08 | Pendiente |
| US-02 Pantalla bloqueada | CU-10 | H2-01, H2-07 | Pendiente |
| US-03 Sin Internet | CU-12 | H2-06, H3-03, H3-04 | Pendiente |
| US-04 Recuperar sesión | CU-11 | H2-10 | Pendiente |
| US-05 Recorrido en el mapa | CU-10, CU-13 | H2-08, H2-12 | Pendiente |
| US-06 Estadísticas | CU-13 | H2-12, H5-08 | Pendiente |
| US-07 Checkpoints | CU-14 | H4-06 | Pendiente |
| US-08, US-09, US-11 Desafíos y equipos | CU-15 | H5-02, H5-04, H5-05 | Pendiente |
| US-10, US-12 Recompensas | CU-16 | H5-07 | Pendiente |

Cada paso reemplaza «Pendiente» por la ruta de sus pruebas.
