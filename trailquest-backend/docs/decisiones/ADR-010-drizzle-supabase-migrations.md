# ADR-010: Drizzle, con migraciones SQL de Supabase

**Estado:** aceptado. Sustituye a Prisma.

## Contexto

Buena parte del valor del producto está en consultas espaciales. Prisma trata los tipos de PostGIS como no soportados, así que esas consultas quedarían fuera de su tipado.

## Alternativas

- **Prisma:** muy conocido y cómodo para lo relacional; lo geoespacial iría en SQL con tipos escritos a mano.
- **SQL con `pg`:** control total, sin tipos.
- **Drizzle:** tipos inferidos del esquema, tipos de columna propios y SQL explícito. Sirve también para SQLite en la app.

## Decisión

Drizzle para consultar. Las migraciones son archivos SQL en `supabase/migrations`, aplicados solo por el CLI de Supabase: RLS, políticas, extensiones y permisos se expresan mejor en SQL, y hay una única herramienta que cambia el esquema.

`@nestjs/drizzle` está en versión 0.0.x, por lo que se usa detrás de un módulo propio, `database/`, que es lo único que habría que cambiar.

## Consecuencias

- El esquema se describe dos veces: en SQL y en Drizzle. Una prueba los compara contra la base real y falla si difieren.
- Quien revise debe leer SQL, que es justo lo que se ejecuta en producción.
