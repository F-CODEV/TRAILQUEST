# Estrategia de pruebas del backend

| Nivel | Qué cubre | Herramienta | Cuándo corre |
|---|---|---|---|
| Unidad | Reglas de dominio, con prueba antes que código | Vitest | Cada PR |
| Integración | Repositorios, transacciones, PostGIS y API completa contra Postgres real | Vitest, Supertest, Supabase local | Cada PR |
| RLS | Políticas con dos usuarios y un anónimo | pgTAP (`supabase test db`) | Cada PR |
| Contrato | El OpenAPI publicado coincide con el cliente de la app | Comparación en CI | Cada PR |
| Carga | Lotes simultáneos y consultas espaciales | Se elige en H6-02 | A mano |

`pnpm test:e2e` compila antes de probar: `test/boot.e2e-spec.ts` arranca `dist/main.js` para comprobar el arranque con configuración inválida y el cierre con SIGTERM. Todavía no necesita Supabase local; la preparación se prueba contra un puerto TCP propio.

La base de datos no se simula: las reglas que importan (unicidad, bloqueo, índices, RLS) viven en ella. Sí se simulan Mapbox y las notificaciones.

## Escenarios obligatorios

| Escenario | Regla | Paso |
|---|---|---|
| El mismo lote dos veces, en serie y en paralelo | RN-05 | H3-02 |
| La misma clave con distinto contenido | RN-05 | H3-02 |
| Finalizar con huecos, reenviar y finalizar | RN-03 | H3-01 |
| Usuario B pide, modifica y borra lo de A | RN-02 | H3-07 |
| Token vencido, de otro emisor, sin firma y con otra audiencia | | H1-03 |
| Redis vacío con eventos pendientes | | H4-01 |
| Salto de posición, túnel sin señal y recorrido en coche | RN-10 | H4-04 |
| Dos canjes simultáneos de la última recompensa | RN-21 | H5-06 |

Los nombres de prueba describen el comportamiento e incluyen la regla: `RN-05: keeps the first point when a sequence is repeated`.
