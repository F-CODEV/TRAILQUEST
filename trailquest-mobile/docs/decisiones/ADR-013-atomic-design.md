# ADR-013: Atomic design

**Estado:** aceptado

## Contexto

La interfaz tiene muchas piezas repetidas (métricas, tarjetas, estados de conexión) en cinco secciones. Sin un orden, se duplican con pequeñas diferencias.

## Alternativas

- **Una biblioteca de componentes externa:** rápida; aspecto genérico y dependencia nativa adicional.
- **Atomic design en toda la app:** ordenado, pero mezcla piezas visuales con reglas de negocio en los niveles altos.
- **Atomic design solo para lo visual y reutilizable, y funcionalidades para lo demás.**

## Decisión

La tercera. `src/components` tiene `atoms`, `molecules`, `organisms` y `templates`, y no conoce el producto. Un organismo que muestra una actividad vive en `features/activities/presentation`.

## Consecuencias

- Las piezas de `components` se prueban con datos simples.
- Cada nivel solo usa niveles inferiores. ESLint verifica que ninguna pieza importe un nivel superior.
- Excepción: un átomo puede usar los átomos básicos (`Text`, `Icon`, `Spinner`). Sin ella, un botón o una insignia repetirían el texto y el icono.
- La duda habitual, «¿molécula u organismo?», se resuelve así: si combina átomos para una sola tarea, es molécula; si forma una sección completa, es organismo.
