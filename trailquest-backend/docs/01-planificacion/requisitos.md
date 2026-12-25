# Requisitos y trazabilidad del backend

## Objetivo

Guardar las actividades que registra la app sin perder ni duplicar datos, decidir si un recorrido es válido y otorgar recompensas que nadie pueda falsificar desde el cliente.

## Alcance

Incluye perfiles, actividades, puntos GPS, rutas, checkpoints, validación, Map Matching, desafíos, equipos, clasificaciones, recompensas y notificaciones.

No incluye pagos, chat, red social ni navegación giro a giro (PRD 2.2). El registro, el inicio de sesión y la recuperación de contraseña los resuelve Supabase Auth ([ADR-009](../decisiones/ADR-009-supabase-auth-jwks.md)).

## Requisitos no funcionales

| ID | Requisito | Cómo se comprueba |
|---|---|---|
| RNF-01 | Reintentar una solicitud no cambia el resultado | Prueba de integración que envía cada lote dos veces, también en paralelo |
| RNF-02 | Un usuario no puede leer ni modificar datos de otro | Pruebas de API y de RLS con dos usuarios |
| RNF-03 | Cobertura de la lógica de dominio de al menos 85% | Umbral en CI |
| RNF-04 | Ningún log contiene coordenadas, tokens ni correos | [Prueba del serializador de logs](../../src/common/logging/json-logger.spec.ts) |
| RNF-05 | Las búsquedas por cercanía usan índice GiST | Prueba que inspecciona el plan de consulta |
| RNF-06 | Un trabajo fallido se reintenta y no se pierde si Redis se reinicia | Prueba que vacía Redis y procesa desde la outbox |

## Trazabilidad

| Historia | Caso de uso | Reglas | Pasos | Pruebas |
|---|---|---|---|---|
| US-01, US-06 Registrar y consultar actividad | CU-02, CU-05 | RN-01 a RN-04 | H3-01, H5-08 | Pendiente |
| US-03, US-04 Sin Internet y recuperación | CU-03 | RN-05 a RN-08 | H3-02, H3-06 | Pendiente |
| US-07 Checkpoints | CU-04 | RN-12, RN-13 | H4-05 | Pendiente |
| US-08 Desafíos | CU-06 | RN-14, RN-15 | H5-01 | Pendiente |
| US-09, US-11 Equipos y clasificación | CU-07 | RN-16, RN-17 | H5-03, H5-05 | Pendiente |
| US-10, US-12 Puntos y canjes | CU-08 | RN-18 a RN-21 | H5-06 | Pendiente |

Cada paso reemplaza «Pendiente» por la ruta de sus pruebas.
