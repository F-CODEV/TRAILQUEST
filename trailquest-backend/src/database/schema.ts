/**
 * The tables, for typed queries. The SQL in `supabase/migrations` creates them
 * (ADR-010); `test/schema.e2e-spec.ts` fails if this file differs.
 */
import { pgTable, text, uuid } from 'drizzle-orm/pg-core';

export const profiles = pgTable('profiles', {
  id: uuid().primaryKey(),
  displayName: text('display_name').notNull().default(''),
  locale: text({ enum: ['es', 'en'] })
    .notNull()
    .default('es'),
  units: text({ enum: ['metric', 'imperial'] })
    .notNull()
    .default('metric'),
});
