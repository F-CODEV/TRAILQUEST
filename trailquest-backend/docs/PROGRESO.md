# Progreso del backend

Criterios de aceptación de la sección 11 del PRD. Se marca uno solo cuando existe una prueba automática que lo demuestra, y se enlaza.

## Backend

- [x] La autenticación funciona. (H1-03) — [tokens reales](../test/auth.e2e-spec.ts), [rotación de claves](../test/key-rotation.e2e-spec.ts) y [perfil propio](../test/users.e2e-spec.ts). El registro y el inicio de sesión son de Supabase; las pantallas, H1-09
- [ ] Los endpoints validan sus entradas. (H1-01, H3-01)
- [ ] Se aplican permisos de propietario. (H3-07)
- [ ] La sincronización es idempotente. (H3-02)
- [ ] Las actividades se almacenan correctamente. (H3-01)
- [ ] Los trabajos asíncronos pueden reintentarse. (H4-01)
- [ ] Las recompensas no pueden duplicarse. (H5-06)
- [ ] Las operaciones sensibles quedan auditadas. (H5-06)

## Geoespacial

- [ ] Los puntos se guardan con coordenadas correctas. (H3-02)
- [ ] Las consultas cercanas utilizan índices espaciales. (H4-02)
- [ ] Los checkpoints se validan por proximidad. (H4-05)
- [ ] Se detectan anomalías de trayectoria. (H4-04)
- [ ] Se calcula la distancia geográfica. (H4-04)
- [ ] Map Matching produce resultados cuando el servicio tiene datos suficientes. (H4-07)
- [ ] Se gestionan errores y límites del proveedor de mapas. (H4-07)

## Entrega

- [x] Documentación de instalación. (H1-02) — [README](../README.md), y la [prueba en CI](../scripts/ci-database.mjs) levanta la base desde cero
- [x] Variables de entorno documentadas. (H1-01) — [prueba](../src/config/env.spec.ts)
- [ ] CI ejecuta pruebas y análisis estático. (H0-07)
