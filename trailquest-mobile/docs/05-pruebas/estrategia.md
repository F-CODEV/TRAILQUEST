# Estrategia de pruebas de la app

| Nivel | Qué cubre | Herramienta | Cuándo corre |
|---|---|---|---|
| Unidad | Dominio: estados, distancia, métricas, reintentos. Prueba antes que código | Jest | Cada PR |
| Integración | Repositorios SQLite y sincronización con red simulada | Jest | Cada PR |
| Componentes | Interfaz por rol y texto, y accesibilidad | React Native Testing Library | Cada PR |
| Punta a punta | Flujos completos en emulador Android | Maestro | PRs con etiqueta `e2e` y `main` |
| Teléfono físico | GPS real, pantalla bloqueada y batería | A mano, con lista de verificación | Pasos marcados `tú` |

Lo que solo existe en un teléfono o en un servidor se sustituye en [`tests/fakes`](../../tests/fakes): el almacenamiento seguro, con su límite de tamaño, y Supabase Auth. La librería de Auth es la real.

La simulación no sustituye la prueba física: un emulador no reproduce el ahorro de batería de cada fabricante ni la señal real.

## Maestro

Los flujos están en `.maestro/flows` y usan `testID`, no textos que cambian con el idioma.

| Comando | Android | iOS |
|---|---|---|
| `setLocation`, `travel` | API 31 o superior | Simulador |
| `setAirplaneMode` | Sí | No tiene efecto |
| Teléfono físico | Sí | No está documentado |

Por eso los flujos sin conexión corren solo en Android.

## Escenarios obligatorios

| Escenario | Nivel | Paso |
|---|---|---|
| Cada transición permitida y cada una prohibida | Unidad | H2-03 |
| Ruta correcta, salto, repetidos, túnel e inmóvil | Unidad, con el simulador | H2-05 |
| Matar la app durante la captura y recuperar | Punta a punta | H2-10 |
| Quitar el permiso a mitad de la carrera | Punta a punta | H2-07 |
| Correr, perder la red, finalizar y sincronizar después | Punta a punta | H3-06 |
| La respuesta se pierde tras guardarse en el servidor | Integración | H3-04 |
| Reinicio con un lote a medias | Integración | H3-04 |
