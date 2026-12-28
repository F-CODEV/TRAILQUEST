/** `users/me`, over HTTP with real tokens of the local Supabase. */
import type { INestApplication } from '@nestjs/common';
import { Client } from 'pg';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { problemSchema } from '../src/common/errors/problem.js';
import { startApi } from './support/api.js';
import { LOCAL_DATABASE_URL } from './support/local-database.js';
import {
  type Account,
  LOCAL_SUPABASE_URL,
  signUp,
} from './support/local-supabase.js';

const ME = '/api/v1/users/me';
const untouched = { displayName: '', locale: 'es', units: 'metric' };

describe('users/me', () => {
  const owner = new Client({ connectionString: LOCAL_DATABASE_URL });
  const accounts: Account[] = [];
  let app: INestApplication<App>;
  let ana: Account;
  let bruno: Account;

  const newAccount = async (metadata?: Record<string, unknown>) => {
    const account = await signUp(metadata === undefined ? {} : { metadata });
    accounts.push(account);
    return account;
  };
  const http = () => request(app.getHttpServer());
  const read = ({ token }: Account) =>
    http().get(ME).set('authorization', `Bearer ${token}`);
  const change = ({ token }: Account, body: object) =>
    http().patch(ME).set('authorization', `Bearer ${token}`).send(body);

  beforeAll(async () => {
    await owner.connect();
    ana = await newAccount();
    bruno = await newAccount();
    app = await startApi({ supabaseUrl: LOCAL_SUPABASE_URL });
  });

  afterAll(async () => {
    await app.close();
    await owner.query('delete from auth.users where id = any ($1)', [
      accounts.map(({ id }) => id),
    ]);
    await owner.end();
    vi.unstubAllEnvs();
  });

  it('returns the display name, locale and units of the caller', async () => {
    await read(ana).expect(200, { id: ana.id, ...untouched });
  });

  it('changes them, and only those of the caller', async () => {
    const changes = { displayName: 'Ana', locale: 'en', units: 'imperial' };

    await change(ana, changes).expect(200, { id: ana.id, ...changes });

    await read(ana).expect(200, { id: ana.id, ...changes });
    await read(bruno).expect(200, { id: bruno.id, ...untouched });
  });

  it('refuses a field that is not its own to change', async () => {
    const response = await change(ana, { id: bruno.id, displayName: 'Eve' });

    expect(response.status).toBe(400);
    expect(problemSchema.parse(response.body).code).toBe('VALIDATION_FAILED');
    await read(bruno).expect(200, { id: bruno.id, ...untouched });
  });

  it('takes nothing about who the caller is from `user_metadata`', async () => {
    // Anyone can write these into their own token.
    const eve = await newAccount({ sub: bruno.id, role: 'service_role' });

    await read(eve).expect(200, { id: eve.id, ...untouched });
    await change(eve, { displayName: 'Eve' }).expect(200);
    await read(bruno).expect(200, { id: bruno.id, ...untouched });
  });

  it('answers 404 once the account is gone, while its token lasts', async () => {
    const gone = await newAccount();
    await owner.query('delete from auth.users where id = $1', [gone.id]);

    for (const response of [
      await read(gone),
      await change(gone, { displayName: 'Gone' }),
    ]) {
      expect(response.status).toBe(404);
      expect(problemSchema.parse(response.body).code).toBe('PROFILE_NOT_FOUND');
    }
  });
});
