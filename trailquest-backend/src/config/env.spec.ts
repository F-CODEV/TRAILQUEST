import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { validateEnv } from './env.js';

const complete = {
  NODE_ENV: 'test',
  PORT: '4000',
  DATABASE_URL: 'postgresql://postgres:postgres@127.0.0.1:54322/postgres',
  SUPABASE_URL: 'http://127.0.0.1:54321',
};

function failureOf(env: Record<string, unknown>): string {
  try {
    validateEnv(env);
  } catch (error) {
    if (error instanceof Error) return error.message;
  }
  throw new Error('The configuration was accepted');
}

describe('validateEnv', () => {
  it('returns typed values for a complete configuration', () => {
    expect(validateEnv(complete)).toEqual({ ...complete, PORT: 4000 });
  });

  it.each([
    'https://project.supabase.co',
    'http://localhost:54321',
    'http://[::1]:54321',
  ])('accepts %s as the Supabase address', (url) => {
    expect(validateEnv({ ...complete, SUPABASE_URL: url }).SUPABASE_URL).toBe(
      url,
    );
  });

  it('listens on port 3000 when none is given', () => {
    const { PORT: _port, ...env } = complete;
    expect(validateEnv(env).PORT).toBe(3000);
  });

  it('drops variables it does not know', () => {
    expect(validateEnv({ ...complete, HOME: '/root' })).not.toHaveProperty(
      'HOME',
    );
  });

  it.each(['NODE_ENV', 'DATABASE_URL', 'SUPABASE_URL'])(
    'names %s when it is missing',
    (name) => {
      expect(failureOf({ ...complete, [name]: undefined })).toBe(
        `Invalid configuration: ${name} is missing`,
      );
    },
  );

  it.each([
    ['NODE_ENV', 'staging-7f3a'],
    ['PORT', 'eighty'],
    ['PORT', '70000'],
    ['PORT', ''],
    ['DATABASE_URL', 'mysql://root:hunter2-7f3a@db.internal/app'],
    ['DATABASE_URL', 'postgresql:hunter2-7f3a'],
    ['SUPABASE_URL', 'not-a-url-7f3a'],
    ['SUPABASE_URL', 'http://7f3a.supabase.co'],
  ])('names %s without showing its value %j', (name, value) => {
    const message = failureOf({ ...complete, [name]: value });
    expect(message).toBe(`Invalid configuration: ${name} is invalid`);
  });

  it('reports every problem at once', () => {
    expect(failureOf({ NODE_ENV: 'test', PORT: 'x' })).toBe(
      'Invalid configuration: PORT is invalid; DATABASE_URL is missing; SUPABASE_URL is missing',
    );
  });

  it('has every variable documented with a valid value in the example', () => {
    const example = parseEnv(
      readFileSync(new URL('../../.env.example', import.meta.url), 'utf8'),
    );

    expect(Object.keys(validateEnv(example)).toSorted()).toEqual(
      Object.keys(example).toSorted(),
    );
    expect(Object.keys(example).toSorted()).toEqual(
      Object.keys(complete).toSorted(),
    );
  });
});
