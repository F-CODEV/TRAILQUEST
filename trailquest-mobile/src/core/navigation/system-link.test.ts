import { invalidLinkPath } from './deep-link';
import { resolveSystemLink } from './system-link';

const server = encodeURIComponent('http://10.0.0.5:8081');
const route = encodeURIComponent('http://10.0.0.5:8081/--/profile');

describe('resolveSystemLink', () => {
  it.each([
    [`exp+trailquest://expo-development-client/?url=${server}`, '/'],
    [`trailquest://expo-development-client/?url=${route}`, '/profile'],
    ['trailquest://activity?__expo_disable_fab=1', '/activity'],
    ['trailquest://teams', '/teams'],
  ])('opens %s', (link, path) => {
    expect(resolveSystemLink(link)).toBe(path);
  });

  it.each([
    `trailquest://expo-development-client/?url=${encodeURIComponent('http://10.0.0.5:8081/--/nowhere')}`,
    'http://10.0.0.5:8081/profile',
    'trailquest://nowhere',
    'trailquest://activity?__expo_url=http%3A%2F%2F%25',
  ])('rejects %s', (link) => {
    expect(resolveSystemLink(link)).toBe(invalidLinkPath);
  });
});
