# Progreso de la app

Criterios de aceptación de la sección 11 del PRD. Se marca uno solo cuando existe una prueba que lo demuestra, y se enlaza. Los que dicen «físico» necesitan además una prueba en teléfono real.

## Seguimiento GPS

- [ ] El usuario puede iniciar una actividad. (H2-08)
- [ ] Se capturan coordenadas válidas. (H2-04, físico H2-13)
- [ ] Se calcula la distancia. (H2-04)
- [ ] Se actualizan las estadísticas. (H2-08)
- [ ] Se puede pausar y reanudar. (H2-09)
- [ ] Se mantiene el registro con pantalla bloqueada dentro de lo que permite el sistema. (H2-07, físico H2-13)
- [ ] Se detectan permisos revocados. (H2-07)
- [ ] Se recupera una sesión interrumpida. (H2-10)
- [ ] No se generan puntos duplicados al recuperar. (H2-10)

## Sin conexión

- [ ] Se puede iniciar una actividad sin Internet. (H2-08)
- [ ] Los puntos se guardan localmente. (H2-06)
- [ ] Se puede finalizar sin conexión. (H3-04)
- [ ] La cola de sincronización persiste después de reiniciar. (H3-03)
- [ ] Los reintentos no duplican registros. (H3-06)
- [ ] Se recupera una sincronización fallida. (H3-06)

## Entrega

- [ ] Build Android instalable. (V1-03)
- [ ] Build iOS instalable. (H6-06)
- [ ] Pruebas en dispositivos físicos. (H2-13)
- [ ] Documentación de instalación. (H1-12)
- [ ] Variables de entorno documentadas. (H1-10)
- [ ] CI ejecuta pruebas y análisis estático. (H0-07)
