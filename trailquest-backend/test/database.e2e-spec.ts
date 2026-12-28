/** Row level security through `database/`, against the local Supabase. */
import { randomUUID } from 'node:crypto';
import { ConfigModule } from '@nestjs/config';
import { Test, type TestingModule } from '@nestjs/testing';
import { sql } from 'drizzle-orm';
import { Client } from 'pg';
import { z } from 'zod';
import { DatabaseModule } from '../src/database/database.module.js';
import { Database, type Transaction } from '../src/database/database.js';
import { profiles } from '../src/database/schema.js';
import { LOCAL_DATABASE_URL } from './support/local-database.js';

const sessionSchema = z.object({
  pid: z.int(),
  role: z.string(),
  claims: z.string().nullable(),
});

async function session(tx: Transaction) {
  const { rows } = await tx.execute(sql`
    select pg_backend_pid() as pid, current_user as role,
      current_setting('request.jwt.claims', true) as claims
  `);
  return sessionSchema.parse(rows[0]);
}

describe('Database.asUser', () => {
  const ana = { sub: randomUUID() };
  const bruno = { sub: randomUUID() };
  // Skips row level security: it sets up the accounts and sees every row.
  const owner = new Client({ connectionString: LOCAL_DATABASE_URL });
  let module: TestingModule;
  let database: Database;

  const storedNames = async () => {
    const { rows } = await owner.query(
      'select id, display_name from public.profiles where id = any ($1)',
      [[ana.sub, bruno.sub]],
    );
    const parsed = z
      .array(z.object({ id: z.uuid(), display_name: z.string() }))
      .parse(rows);
    return Object.fromEntries(parsed.map((row) => [row.id, row.display_name]));
  };

  beforeAll(async () => {
    await owner.connect();
    for (const { sub } of [ana, bruno]) {
      await owner.query('insert into auth.users (id, email) values ($1, $2)', [
        sub,
        `${sub}@example.com`,
      ]);
    }
    module = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
          ignoreEnvVars: true,
          load: [() => ({ DATABASE_URL: LOCAL_DATABASE_URL })],
        }),
        DatabaseModule,
      ],
    }).compile();
    database = module.get(Database);
  });

  afterAll(async () => {
    await module.close();
    await owner.query('delete from auth.users where id = any ($1)', [
      [ana.sub, bruno.sub],
    ]);
    await owner.end();
  });

  it('returns no rows without a user, even with no filter', async () => {
    const rows = await database.asUser(null, (tx) =>
      tx.select().from(profiles),
    );

    expect(rows).toEqual([]);
    // They are there.
    expect(Object.keys(await storedNames())).toHaveLength(2);
  });

  it('runs as `authenticated` with the claims of the user', async () => {
    const inside = await database.asUser(
      { ...ana, email: 'ana@example.com' },
      session,
    );

    expect(inside.role).toBe('authenticated');
    expect(JSON.parse(inside.claims ?? '')).toEqual({
      sub: ana.sub,
      email: 'ana@example.com',
      role: 'authenticated',
    });
  });

  it('never hands `user_metadata` to the database', async () => {
    const inside = await database.asUser(
      { ...ana, user_metadata: { role: 'service_role' } },
      session,
    );

    expect(JSON.parse(inside.claims ?? '')).toEqual({
      sub: ana.sub,
      role: 'authenticated',
    });
  });

  it('shows a user only their own profile, even with no filter', async () => {
    const rows = await database.asUser(ana, (tx) => tx.select().from(profiles));

    expect(rows).toEqual([
      { id: ana.sub, displayName: '', locale: 'es', units: 'metric' },
    ]);
  });

  it('changes only their own profile, even with no filter', async () => {
    await database.asUser(ana, (tx) =>
      tx.update(profiles).set({ displayName: 'Ana' }),
    );

    expect(await storedNames()).toEqual({ [ana.sub]: 'Ana', [bruno.sub]: '' });
  });

  it('leaves no user behind on the pooled connection', async () => {
    const first = await database.asUser(ana, session);
    const second = await database.asUser(null, session);

    expect(second.pid).toBe(first.pid);
    expect(second.claims).toBe('');
  });

  it('undoes the changes when the work fails', async () => {
    const failure = database.asUser(bruno, async (tx) => {
      await tx.update(profiles).set({ displayName: 'Bruno' });
      throw new Error('stop');
    });

    await expect(failure).rejects.toThrow('stop');
    expect((await storedNames())[bruno.sub]).toBe('');
  });

  it('refuses claims without a user ID, before running anything', async () => {
    const work = vi.fn<() => Promise<void>>();

    await expect(database.asUser({ sub: 'not-a-uuid' }, work)).rejects.toThrow(
      z.ZodError,
    );
    expect(work).not.toHaveBeenCalled();
  });
});
