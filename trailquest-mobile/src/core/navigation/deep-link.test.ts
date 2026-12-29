import { invalidLinkPath, resolveDeepLink } from './deep-link';

const id = '4f9c2a1e-8b7d-4c3a-9e2f-1a6b5c4d3e2f';

describe('resolveDeepLink', () => {
  it.each([
    ['trailquest://', '/'],
    ['trailquest:///', '/'],
    ['/', '/'],
    ['trailquest://activity', '/activity'],
    ['trailquest:///challenges/', '/challenges'],
    ['trailquest://teams', '/teams'],
    ['trailquest://profile', '/profile'],
    ['trailquest://catalog', '/catalog'],
    [`trailquest://challenges/${id}`, `/challenges/${id}`],
    [`/teams/${id}`, `/teams/${id}`],
  ])('opens %s', (link, path) => {
    expect(resolveDeepLink(link)).toBe(path);
  });

  it.each([
    'trailquest://nowhere',
    'trailquest://_sitemap',
    'trailquest://welcome',
    'trailquest://challenges/123',
    'trailquest://teams/not-a-uuid',
    `trailquest://profile/${id}`,
    `trailquest://challenges/${id}/edit`,
    `trailquest://challenges/${id}?points=100`,
    'trailquest://activity#top',
    'trailquest://challenges/../profile',
    'trailquest://challenges//x',
    'https://example.com/profile',
  ])('rejects %s', (link) => {
    expect(resolveDeepLink(link)).toBe(invalidLinkPath);
  });
});

describe('resolveDeepLink with the links of the emails', () => {
  const code = '0b8f3c1e-2a4d-4b6f-8c9e-1d2a3b4c5d6e';
  const flow = 'd3de618cfca2718a343262dd9060057c';
  // As Auth sends them: the error goes in the query and in the fragment.
  const failure =
    'error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid';

  it.each(['reset-password', 'sign-in'])('opens %s with its code', (route) => {
    expect(resolveDeepLink(`trailquest://${route}?code=${code}&sb_flow_id=${flow}`)).toBe(
      `/${route}?code=${code}&sb_flow_id=${flow}`,
    );
    expect(resolveDeepLink(`trailquest://${route}?code=${code}`)).toBe(
      `/${route}?code=${code}`,
    );
    expect(resolveDeepLink(`trailquest://${route}?code=${code}#sb=`)).toBe(
      `/${route}?code=${code}`,
    );
  });

  it.each([
    `?${failure}&sb_flow_id=${flow}#${failure}&sb=`,
    `#${failure}&sb=`,
    `?${failure}`,
  ])('keeps only that the link failed from %s', (rest) => {
    expect(resolveDeepLink(`trailquest://reset-password${rest}`)).toBe(
      '/reset-password?link=failed',
    );
  });

  it.each([
    ['trailquest://reset-password', '/reset-password'],
    ['trailquest://sign-in', '/sign-in'],
  ])('opens %s without anything', (link, path) => {
    expect(resolveDeepLink(link)).toBe(path);
  });

  it.each([
    'trailquest://reset-password?code=123',
    `trailquest://reset-password?code=${code}&next=profile`,
    `trailquest://reset-password?code=${code}&sb_flow_id=../../other`,
    `trailquest://reset-password?code=${code}&code=${flow}`,
    `trailquest://reset-password#access_token=abc&refresh_token=def&type=recovery`,
    `trailquest://sign-up?code=${code}`,
    `trailquest://profile?code=${code}`,
  ])('rejects %s', (link) => {
    expect(resolveDeepLink(link)).toBe(invalidLinkPath);
  });
});
