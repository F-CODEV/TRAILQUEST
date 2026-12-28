/** Both descriptions of the tables, in the same shape, to compare them. */
import { is } from 'drizzle-orm';
import { getTableConfig, PgTable } from 'drizzle-orm/pg-core';
import type { ClientBase } from 'pg';
import { z } from 'zod';

const columnSchema = z.object({
  table: z.string(),
  column: z.string(),
  type: z.string(),
  notNull: z.boolean(),
  hasDefault: z.boolean(),
  primaryKey: z.boolean(),
});

export type Column = z.infer<typeof columnSchema>;

const byName = (a: Column, b: Column) =>
  `${a.table}.${a.column}`.localeCompare(`${b.table}.${b.column}`);

/** The columns of every table that `schema` exports. */
export function declaredColumns(schema: Record<string, unknown>): Column[] {
  return Object.values(schema)
    .filter((value) => is(value, PgTable))
    .flatMap((table) => {
      const { name, columns, primaryKeys } = getTableConfig(table);
      const composite = new Set(
        primaryKeys.flatMap((key) => key.columns.map((column) => column.name)),
      );
      return columns.map((column) => ({
        table: name,
        column: column.name,
        type: column.getSQLType(),
        notNull: column.notNull,
        hasDefault: column.hasDefault,
        primaryKey: column.primary || composite.has(column.name),
      }));
    })
    .toSorted(byName);
}

/** The columns of every table in `public`, where the Drizzle tables live. */
export async function databaseColumns(client: ClientBase): Promise<Column[]> {
  const { rows } = await client.query(`
    select
      c.relname as "table",
      a.attname as "column",
      format_type(a.atttypid, a.atttypmod) as "type",
      a.attnotnull as "notNull",
      a.atthasdef or a.attidentity <> '' as "hasDefault",
      coalesce(a.attnum = any (i.indkey), false) as "primaryKey"
    from pg_class c
    join pg_attribute a
      on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
    left join pg_index i on i.indrelid = c.oid and i.indisprimary
    where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
  `);
  return z.array(columnSchema).parse(rows).toSorted(byName);
}
