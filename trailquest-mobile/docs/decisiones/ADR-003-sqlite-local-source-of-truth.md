# ADR-003: SQLite como fuente de verdad local

**Estado:** aceptado

## Contexto

Durante una carrera el sistema puede cerrar la app en cualquier momento y puede no haber Internet. Lo que esté solo en memoria se pierde.

## Alternativas

- **Memoria y guardado al finalizar:** rápido; una interrupción pierde toda la carrera.
- **Almacenamiento clave-valor:** persiste, pero reescribe toda la lista en cada punto y no tiene transacciones.
- **SQLite:** transacciones, orden e inserciones pequeñas.

## Decisión

SQLite en modo WAL, con Drizzle. Cada punto se guarda junto con las métricas resultantes en una transacción. La interfaz lee de la base.

## Consecuencias

- Tras una interrupción se pierde, como mucho, el punto que no llegó a guardarse.
- La tarea en segundo plano y la interfaz usan la base a la vez; WAL permite leer mientras se escribe.
- El esquema local necesita migraciones propias, y deben conservar las actividades pendientes de enviar.
