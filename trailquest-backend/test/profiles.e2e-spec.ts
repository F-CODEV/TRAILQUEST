/** The profile queries, against the local Supabase. */
import { randomUUID } from 'node:crypto';
import { ConfigModule } from '@nestjs/config';
import { Test, type TestingModule } from '@nestjs/testing';
import { Client } from 'pg';
import { DatabaseModule } from '../src/database/database.module.js';
import { ProfileRepository } from '../src/modules/users/profile.repository.js';
import { LOCAL_DATABASE_URL } from './support/local-database.js';

describe('ProfileRepository', () => {
  const ana = { sub: randomUUID() };
  const bruno = { sub: randomUUID() };
  const owner = new Client({ connectionString: LOCAL_DATABASE_URL });
  const untouched = { displayName: '', locale: 'es', units: 'metric' };
  let module: TestingModule;
  let repository: ProfileRepository;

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
      providers: [ProfileRepository],
    }).compile();
    repository = module.get(ProfileRepository);
  });

  afterAll(async () => {
    await module.close();
    await owner.query('delete from auth.users where id = any ($1)', [
      [ana.sub, bruno.sub],
    ]);
    await owner.end();
  });

  it('finds the profile of the user', async () => {
    await expect(repository.find(ana)).resolves.toEqual({
      id: ana.sub,
      ...untouched,
    });
  });

  it('changes only the fields given, and only for that user', async () => {
    await repository.update(ana, { displayName: 'Ana' });
    const updated = await repository.update(ana, { units: 'imperial' });

    expect(updated).toEqual({
      id: ana.sub,
      displayName: 'Ana',
      locale: 'es',
      units: 'imperial',
    });
    await expect(repository.find(bruno)).resolves.toEqual({
      id: bruno.sub,
      ...untouched,
    });
  });

  it('finds and changes nothing for a user without a profile', async () => {
    const nobody = { sub: randomUUID() };

    await expect(repository.find(nobody)).resolves.toBeUndefined();
    await expect(
      repository.update(nobody, { displayName: 'Nobody' }),
    ).resolves.toBeUndefined();
  });
});
