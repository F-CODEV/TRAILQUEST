import { parseSupabaseConfig } from './supabase-config';

const publishableKey = 'sb_publishable_example';
const parse = (url: unknown, key: unknown = publishableKey, allowHttp = false) =>
  parseSupabaseConfig({ url, publishableKey: key }, { allowHttp });

describe('parseSupabaseConfig', () => {
  it('takes the address without its final slash', () => {
    expect(parse('https://project.supabase.co/')).toEqual({
      url: 'https://project.supabase.co',
      publishableKey,
    });
  });

  it('allows plain HTTP only when asked to, for a local Supabase', () => {
    expect(parse('http://192.168.1.20:54321')).toBeNull();
    expect(parse('http://192.168.1.20:54321', publishableKey, true)).not.toBeNull();
  });

  it.each([
    [undefined, publishableKey],
    ['not a url', publishableKey],
    ['ftp://project.supabase.co', publishableKey],
    ['https://project.supabase.co', undefined],
    ['https://project.supabase.co', ''],
    ['https://project.supabase.co', ['sb', 'secret', 'example'].join('_')],
  ])('rejects %s with the key %s', (url, key) => {
    expect(parseSupabaseConfig({ url, publishableKey: key }, { allowHttp: true })).toBe(
      null,
    );
  });
});
