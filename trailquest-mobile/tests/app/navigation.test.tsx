import { act, screen, userEvent } from '@testing-library/react-native';
import { router } from 'expo-router';
import type * as Linking from 'expo-linking';
import { renderRouter } from 'expo-router/testing-library';
import { BackHandler, DeviceEventEmitter } from 'react-native';

import { sessionStore } from '@/features/auth/application/session-store';
import { messages } from '@/i18n/messages';

jest.mock('expo-localization', () => ({
  useLocales: () => [
    { languageCode: 'en', languageTag: 'en-US', measurementSystem: 'metric' },
  ],
}));

// Jest runs as iOS, which has no back button: use the Android implementation.
jest.mock('react-native/Libraries/Utilities/BackHandler', () =>
  jest.requireActual<object>('react-native/Libraries/Utilities/BackHandler.android'),
);

const t = messages.en;
const id = '4f9c2a1e-8b7d-4c3a-9e2f-1a6b5c4d3e2f';
const sections = ['explore', 'activity', 'challenges', 'teams', 'profile'] as const;

// The testing library replaces this module, and the router copies its functions on
// first use: spy on the replacement itself, once, before anything renders.
const linking = jest.requireMock<typeof Linking>('expo-linking');
const linkingURL = jest.spyOn(linking, 'getLinkingURL');
const linkListener = jest.spyOn(linking, 'addEventListener');
/** Called when the back button is not handled: Android then leaves the app. */
const exit = jest.spyOn(BackHandler, 'exitApp');

const open = (url: string) => renderRouter('src/app', { initialUrl: url });

/**
 * Starts the app from a link, as the device does: the whole URL goes to the router,
 * which `initialUrl` would cut down to its path.
 */
const openLink = (link: string) => {
  linkingURL.mockReturnValue(link);
  return renderRouter('src/app', { initialUrl: null });
};

const pressBack = () =>
  act(() => {
    DeviceEventEmitter.emit('hardwareBackPress');
  });

/** The screen in front. The ones behind it are hidden from the queries. */
const shown = (testID: string) => screen.getByTestId(testID);

beforeEach(async () => {
  linkingURL.mockReset();
  linkListener.mockClear();
  exit.mockReset().mockImplementation(() => undefined);
  await act(() => {
    sessionStore.signOut();
  });
});

describe('without a session', () => {
  it.each([
    '/',
    '/activity',
    '/challenges',
    '/teams',
    '/profile',
    `/challenges/${id}`,
    `/teams/${id}`,
  ])('shows the welcome screen instead of %s', async (url) => {
    await open(url);

    expect(shown('welcome-screen')).toBeOnTheScreen();
    for (const section of sections) {
      expect(screen.queryByTestId(`${section}-screen`)).not.toBeOnTheScreen();
    }
    expect(screen.queryByTestId('challenge-screen')).not.toBeOnTheScreen();
    expect(screen.queryByTestId('team-screen')).not.toBeOnTheScreen();
  });

  it('lets a development build in without an account', async () => {
    const user = userEvent.setup();
    await open('/');

    await user.press(screen.getByRole('button', { name: t.welcome.devSignIn }));

    expect(shown('explore-screen')).toBeOnTheScreen();
  });

  it('has no way in without an account in a release build', async () => {
    const development = __DEV__;
    Object.assign(globalThis, { __DEV__: false });
    try {
      await open('/');

      expect(shown('welcome-screen')).toBeOnTheScreen();
      expect(
        screen.queryByRole('button', { name: t.welcome.devSignIn }),
      ).not.toBeOnTheScreen();
    } finally {
      Object.assign(globalThis, { __DEV__: development });
    }
  });
});

describe('with a session', () => {
  beforeEach(async () => {
    await act(() => {
      sessionStore.signIn();
    });
  });

  it('shows each of the five sections from its tab', async () => {
    const user = userEvent.setup();
    await open('/');
    expect(shown('explore-screen')).toBeOnTheScreen();

    for (const section of [...sections].reverse()) {
      await user.press(screen.getByTestId(`tab-${section}`));

      expect(shown(`${section}-screen`)).toBeOnTheScreen();
      expect(screen.getByRole('header', { name: t.sections[section] })).toBeOnTheScreen();
    }
  });

  it('returns to the welcome screen on sign out, with nothing to go back to', async () => {
    const user = userEvent.setup();
    await open('/profile');

    await user.press(screen.getByRole('button', { name: t.profile.signOut }));
    expect(shown('welcome-screen')).toBeOnTheScreen();
    await pressBack();

    expect(exit).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('profile-screen')).not.toBeOnTheScreen();
  });
});

describe('deep links', () => {
  beforeEach(async () => {
    await act(() => {
      sessionStore.signIn();
    });
  });

  it.each([
    ['trailquest://', 'explore-screen'],
    ['trailquest://activity', 'activity-screen'],
    ['trailquest://profile', 'profile-screen'],
    [`trailquest://challenges/${id}`, 'challenge-screen'],
    [`trailquest://teams/${id}`, 'team-screen'],
  ])('opens %s', async (link, testID) => {
    await openLink(link);

    expect(shown(testID)).toBeOnTheScreen();
  });

  it.each([
    'trailquest://nowhere',
    'trailquest://_sitemap',
    'trailquest://challenges/123',
    'trailquest://teams/not-a-uuid',
    `trailquest://teams/${id}?role=admin`,
  ])('rejects %s', async (link) => {
    const user = userEvent.setup();
    await openLink(link);

    expect(shown('not-found-screen')).toBeOnTheScreen();
    expect(screen.queryByTestId('team-screen')).not.toBeOnTheScreen();
    expect(screen.queryByTestId('challenge-screen')).not.toBeOnTheScreen();

    await user.press(screen.getByRole('button', { name: t.notFound.action }));

    expect(shown('explore-screen')).toBeOnTheScreen();
  });

  it('asks for a session before opening a link', async () => {
    await act(() => {
      sessionStore.signOut();
    });

    await openLink(`trailquest://teams/${id}`);

    expect(shown('welcome-screen')).toBeOnTheScreen();
    expect(screen.queryByTestId('team-screen')).not.toBeOnTheScreen();
  });

  it('checks the links that arrive while the app is open', async () => {
    await openLink('trailquest://');
    const receive = async (url: string) => {
      await act(() => {
        for (const [, listener] of linkListener.mock.calls) listener({ url });
      });
    };

    await receive(`trailquest://challenges/${id}`);
    expect(shown('challenge-screen')).toBeOnTheScreen();

    await receive('trailquest://challenges/123');
    expect(shown('not-found-screen')).toBeOnTheScreen();
  });

  it('leaves nothing behind after a rejected link that arrived in use', async () => {
    const user = userEvent.setup();
    await openLink('trailquest://');
    await act(() => {
      for (const [, listener] of linkListener.mock.calls) {
        listener({ url: 'trailquest://nowhere' });
      }
    });

    await user.press(screen.getByRole('button', { name: t.notFound.action }));
    expect(shown('explore-screen')).toBeOnTheScreen();
    await pressBack();

    expect(exit).toHaveBeenCalledTimes(1);
  });

  it('leaves the section on its list after a detail with a bad value', async () => {
    const user = userEvent.setup();
    await open('/');
    await user.press(screen.getByTestId('tab-teams'));
    await act(() => {
      router.push('/teams/123');
    });

    await user.press(screen.getByRole('button', { name: t.notFound.action }));
    expect(shown('explore-screen')).toBeOnTheScreen();
    await user.press(screen.getByTestId('tab-teams'));

    expect(shown('teams-screen')).toBeOnTheScreen();
  });

  it.each(['/challenges/123', '/teams/123'] as const)(
    'also validates the parameter of %s inside the app',
    async (path) => {
      await open('/');

      await act(() => {
        router.push(path);
      });

      expect(shown('not-found-screen')).toBeOnTheScreen();
    },
  );
});

describe('the Android back button', () => {
  beforeEach(async () => {
    await act(() => {
      sessionStore.signIn();
    });
  });

  it('leaves the app from Explore', async () => {
    await open('/');

    await pressBack();

    expect(exit).toHaveBeenCalledTimes(1);
  });

  it.each(sections.slice(1))('goes from %s to Explore, then leaves', async (section) => {
    const user = userEvent.setup();
    await open('/');
    await user.press(screen.getByTestId(`tab-${section}`));

    await pressBack();

    expect(shown('explore-screen')).toBeOnTheScreen();
    expect(exit).not.toHaveBeenCalled();
    await pressBack();
    expect(exit).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['challenges', 'challenge-screen'],
    ['teams', 'team-screen'],
  ])('goes from a detail of %s to its list first', async (section, detail) => {
    await openLink(`trailquest://${section}/${id}`);
    expect(shown(detail)).toBeOnTheScreen();

    await pressBack();
    expect(shown(`${section}-screen`)).toBeOnTheScreen();
    await pressBack();
    expect(shown('explore-screen')).toBeOnTheScreen();
    expect(exit).not.toHaveBeenCalled();
  });
});

describe('an unexpected error', () => {
  it('shows a screen that can try again, without the error details', async () => {
    const silence = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    let broken = true;
    function Flaky() {
      if (broken) throw new Error('secret detail');
      return null;
    }
    const user = userEvent.setup();
    await act(() => {
      sessionStore.signIn();
    });

    await renderRouter(
      { appDir: 'src/app', overrides: { '(app)/(tabs)/activity': Flaky } },
      { initialUrl: '/activity' },
    );

    expect(shown('error-screen')).toBeOnTheScreen();
    expect(screen.queryByText(/secret detail/)).not.toBeOnTheScreen();

    broken = false;
    await user.press(screen.getByRole('button', { name: t.unexpectedError.retry }));

    expect(screen.queryByTestId('error-screen')).not.toBeOnTheScreen();
    silence.mockRestore();
  });
});
