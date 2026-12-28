import { parseThemePreference, resolveScheme } from './preference';

describe('resolveScheme', () => {
  it('follows the system by default', () => {
    expect(resolveScheme('system', 'dark')).toBe('dark');
    expect(resolveScheme('system', 'light')).toBe('light');
  });

  it('uses the light theme when the system does not say', () => {
    expect(resolveScheme('system', null)).toBe('light');
    expect(resolveScheme('system', 'unspecified')).toBe('light');
  });

  it('keeps the chosen theme whatever the system does', () => {
    expect(resolveScheme('light', 'dark')).toBe('light');
    expect(resolveScheme('dark', 'light')).toBe('dark');
  });
});

describe('parseThemePreference', () => {
  it.each(['system', 'light', 'dark'])('accepts the stored value %s', (value) => {
    expect(parseThemePreference(value)).toBe(value);
  });

  it.each([null, undefined, '', 'blue', 3])('follows the system for %p', (value) => {
    expect(parseThemePreference(value)).toBe('system');
  });
});
