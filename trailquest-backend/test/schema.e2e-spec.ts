/** ADR-010: the Drizzle schema describes the database that the SQL creates. */
import { Client } from 'pg';
import * as schema from '../src/database/schema.js';
import { LOCAL_DATABASE_URL } from './support/local-database.js';
import { databaseColumns, declaredColumns } from './support/tables.js';

describe('Drizzle schema', () => {
  const client = new Client({ connectionString: LOCAL_DATABASE_URL });

  beforeAll(async () => {
    await client.connect();
  });

  afterAll(async () => {
    await client.end();
  });

  it('matches the tables, columns, types, defaults and keys', async () => {
    expect(declaredColumns(schema)).toEqual(await databaseColumns(client));
  });

  it.each([
    'alter table public.profiles add column probe text',
    'alter table public.profiles alter column display_name drop not null',
    'alter table public.profiles alter column locale drop default',
    'create table public.probe (id uuid primary key)',
  ])('tells them apart after: %s', async (change) => {
    await client.query('begin');
    try {
      await client.query(change);

      expect(declaredColumns(schema)).not.toEqual(
        await databaseColumns(client),
      );
    } finally {
      await client.query('rollback');
    }
  });
});
