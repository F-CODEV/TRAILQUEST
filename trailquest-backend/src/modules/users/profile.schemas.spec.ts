import { updateProfileSchema } from './profile.schemas.js';

const nameOf = (length: number) => ({ displayName: 'a'.repeat(length) });

describe('updateProfileSchema', () => {
  it.each([
    { displayName: 'Ana' },
    { locale: 'en' },
    { units: 'imperial' },
    { displayName: '', locale: 'es', units: 'metric' },
  ])('accepts %j', (changes) => {
    expect(updateProfileSchema.parse(changes)).toEqual(changes);
  });

  it('trims the display name', () => {
    expect(updateProfileSchema.parse({ displayName: '  Ana  ' })).toEqual({
      displayName: 'Ana',
    });
  });

  it('accepts a display name of 50 characters and refuses 51', () => {
    expect(updateProfileSchema.safeParse(nameOf(50)).success).toBe(true);
    expect(updateProfileSchema.safeParse(nameOf(51)).success).toBe(false);
  });

  it.each([
    {},
    { displayName: null },
    { locale: 'fr' },
    { units: 'nautical' },
    { id: '00000000-0000-4000-8000-00000000000b' },
    { displayName: 'Ana', role: 'admin' },
    // Postgres cannot store the first; neither belongs in a name.
    { displayName: 'A\u0000na' },
    { displayName: 'Ana\nMaria' },
  ])('refuses %j', (changes) => {
    expect(updateProfileSchema.safeParse(changes).success).toBe(false);
  });
});
