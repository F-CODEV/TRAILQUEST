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
