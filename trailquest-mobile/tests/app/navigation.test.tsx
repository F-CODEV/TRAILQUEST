import { act, screen, userEvent } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import { BackHandler, DeviceEventEmitter } from 'react-native';

import { messages } from '@/i18n/messages';

import { openLink, receiveLink, resetLinks } from '../links';
import { storedItems, storeSession, withFakeAuthServer } from '../session';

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

/** Called when the back button is not handled: Android then leaves the app. */
const exit = jest.spyOn(BackHandler, 'exitApp');

const open = (url: string) => renderRouter('src/app', { initialUrl: url });

const pressBack = () =>
  act(() => {
    DeviceEventEmitter.emit('hardwareBackPress');
  });

/** The screen in front. The ones behind it are hidden from the queries. */
const shown = (testID: string) => screen.getByTestId(testID);

withFakeAuthServer();

beforeEach(() => {
  resetLinks();
  exit.mockReset().mockImplementation(() => undefined);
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

  it.each([
    ['welcome-sign-up', 'sign-up-screen'],
    ['welcome-sign-in', 'sign-in-screen'],
  ])('leads from %s to its form, and back', async (button, screenID) => {
    const user = userEvent.setup();
    await open('/');

    await user.press(screen.getByTestId(button));
    expect(shown(screenID)).toBeOnTheScreen();
    await pressBack();

    expect(shown('welcome-screen')).toBeOnTheScreen();
    expect(screen.queryByTestId(screenID)).not.toBeOnTheScreen();
  });

  it('goes back from recovering the password to signing in', async () => {
    const user = userEvent.setup();
    await open('/');
    await user.press(screen.getByTestId('welcome-sign-in'));
    await user.press(screen.getByTestId('sign-in-forgot-password'));
    expect(shown('forgot-password-screen')).toBeOnTheScreen();

    await pressBack();

    expect(shown('sign-in-screen')).toBeOnTheScreen();
  });
});

describe('with a session', () => {
  beforeEach(() => storeSession());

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

    await user.press(screen.getByRole('button', { name: t.auth.signOut.action }));
    expect(shown('welcome-screen')).toBeOnTheScreen();
    await pressBack();

    expect(exit).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('profile-screen')).not.toBeOnTheScreen();
  });
});

describe('deep links', () => {
  beforeEach(() => storeSession());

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
    storedItems().clear();

    await openLink(`trailquest://teams/${id}`);

    expect(shown('welcome-screen')).toBeOnTheScreen();
    expect(screen.queryByTestId('team-screen')).not.toBeOnTheScreen();
  });

  it('checks the links that arrive while the app is open', async () => {
    await openLink('trailquest://');
    await receiveLink(`trailquest://challenges/${id}`);
    expect(shown('challenge-screen')).toBeOnTheScreen();

    await receiveLink('trailquest://challenges/123');
    expect(shown('not-found-screen')).toBeOnTheScreen();
  });

  it('leaves nothing behind after a rejected link that arrived in use', async () => {
    const user = userEvent.setup();
    await openLink('trailquest://');
    await receiveLink('trailquest://nowhere');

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
  beforeEach(() => storeSession());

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
    await storeSession();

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
