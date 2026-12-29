import { act, screen, userEvent, waitFor } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { countUnsyncedActivities } from '@/features/activity/application/unsynced-activities';
import { resetAuth } from '@/features/auth/auth';
import { messages } from '@/i18n/messages';

import { fakeSession, reply } from '../fakes/auth-server';
import { openLink, receiveLink, resetLinks } from '../links';
import { storedItems, storeSession, withFakeAuthServer } from '../session';

jest.mock('expo-localization', () => ({
  useLocales: () => [
    { languageCode: 'en', languageTag: 'en-US', measurementSystem: 'metric' },
  ],
}));

// No run can be saved yet: this is what H2-06 will answer.
jest.mock('@/features/activity/application/unsynced-activities', () => ({
  countUnsyncedActivities: jest.fn(),
}));

const t = messages.en;
const code = '0b8f3c1e-2a4d-4b6f-8c9e-1d2a3b4c5d6e';
const unsynced = jest.mocked(countUnsyncedActivities);

const server = withFakeAuthServer();

beforeEach(() => {
  resetLinks();
  unsynced.mockReset().mockResolvedValue(0);
});

const open = (url: string) => renderRouter('src/app', { initialUrl: url });
const shown = (testID: string) => screen.findByTestId(testID);
const missing = (testID: string) => screen.queryByTestId(testID);
const errorText = (message: string) => screen.queryByRole('alert', { name: message });

const type = async (testID: string, text: string) => {
  await userEvent.setup().type(screen.getByTestId(testID), text);
};
const press = async (testID: string) => {
  await userEvent.setup().press(screen.getByTestId(testID));
};

/** A reply that waits to be released, to look at the screen meanwhile. */
const held = (answer: () => Promise<Response>) => {
  let release: () => void = () => undefined;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  return {
    reply: () => gate.then(answer),
    release: () => act(release),
  };
};

/** The forms are reached from the welcome screen: no link opens them empty. */
const openForm = async (form: 'sign-in' | 'sign-up' | 'forgot-password') => {
  await open('/');
  await press(form === 'sign-up' ? 'welcome-sign-up' : 'welcome-sign-in');
  if (form === 'forgot-password') await press('sign-in-forgot-password');
};

const fill = async (form: 'sign-in' | 'sign-up') => {
  await type(`${form}-email`, 'ana@example.com');
  await type(`${form}-password`, 'correct horse');
  if (form === 'sign-up') await type('sign-up-confirmation', 'correct horse');
};

describe('the forms', () => {
  it('says next to each field what is wrong, and sends nothing', async () => {
    await openForm('sign-up');
    await press('sign-up-submit');

    await waitFor(() => {
      expect(errorText(t.auth.fieldErrors['email-required'])).toBeOnTheScreen();
    });
    expect(errorText(t.auth.fieldErrors['password-required'])).toBeOnTheScreen();
    expect(screen.getByTestId('sign-up-email')).toHaveProp(
      'accessibilityHint',
      t.auth.fieldErrors['email-required'],
    );
    expect(server.current.calls).toHaveLength(0);
  });

  it('clears an error once the value is corrected', async () => {
    await openForm('sign-up');
    await type('sign-up-email', 'ana@');
    await type('sign-up-password', 'short');
    await type('sign-up-confirmation', 'other');
    await press('sign-up-submit');
    await waitFor(() => {
      expect(errorText(t.auth.fieldErrors['email-invalid'])).toBeOnTheScreen();
    });
    expect(errorText(t.auth.fieldErrors['password-too-short'])).toBeOnTheScreen();
    expect(errorText(t.auth.fieldErrors['passwords-differ'])).toBeOnTheScreen();

    await type('sign-up-email', 'example.com');

    await waitFor(() => {
      expect(errorText(t.auth.fieldErrors['email-invalid'])).not.toBeOnTheScreen();
    });
  });

  it.each([
    ['sign-in', 'token:password'],
    ['sign-up', 'signup'],
  ] as const)('sends the %s form once, however it is pressed', async (form, endpoint) => {
    const slow = held(reply.error(503, 'unexpected_failure'));
    server.current.on(endpoint, slow.reply);
    await openForm(form);
    await fill(form);

    await press(`${form}-submit`);
    await press(`${form}-submit`);
    // The keyboard can submit too.
    await userEvent
      .setup()
      .type(
        screen.getByTestId(
          form === 'sign-in' ? 'sign-in-password' : 'sign-up-confirmation',
        ),
        '',
        { submitEditing: true },
      );

    expect(screen.getByTestId(`${form}-submit`)).toBeBusy();
    expect(server.current.callsTo(endpoint)).toHaveLength(1);
    await slow.release();
    await waitFor(() => {
      expect(screen.getByTestId(`${form}-submit`)).not.toBeBusy();
    });
  });

  it('says that the service is missing in a build without its keys', async () => {
    const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
    Object.assign(process.env, { EXPO_PUBLIC_SUPABASE_URL: '' });
    try {
      await openForm('sign-in');
      await fill('sign-in');
      await press('sign-in-submit');

      expect(await shown('auth-failure')).toBeOnTheScreen();
      expect(screen.getByText(t.auth.failures.unavailable)).toBeOnTheScreen();
    } finally {
      Object.assign(process.env, { EXPO_PUBLIC_SUPABASE_URL: url });
    }
  });
});

describe('signing in', () => {
  it('enters the app with the right password', async () => {
    await openForm('sign-in');
    await fill('sign-in');

    await press('sign-in-submit');

    expect(await shown('explore-screen')).toBeOnTheScreen();
    expect(missing('sign-in-screen')).not.toBeOnTheScreen();
    expect(storedItems().size).toBeGreaterThan(0);
  });

  it('does not say which of the email and the password is wrong', async () => {
    server.current.on('token:password', reply.error(400, 'invalid_credentials'));
    await openForm('sign-in');
    await fill('sign-in');

    await press('sign-in-submit');

    expect(await shown('auth-failure')).toBeOnTheScreen();
    expect(screen.getByText(t.auth.failures['invalid-credentials'])).toBeOnTheScreen();
  });
});

describe('signing up and recovering', () => {
  it.each([
    ['a new email', reply.ok({ id: code })],
    ['a registered email', reply.error(422, 'user_already_exists')],
  ])('sends %s to the inbox', async (_, answer) => {
    server.current.on('signup', answer);
    await openForm('sign-up');
    await fill('sign-up');

    await press('sign-up-submit');

    expect(await shown('sign-up-sent')).toBeOnTheScreen();
    expect(screen.getByText(t.auth.signUp.sentMessage)).toBeOnTheScreen();
    await press('sign-up-to-sign-in');
    expect(await shown('sign-in-screen')).toBeOnTheScreen();
  });

  it.each([
    ['there is an account', reply.ok({})],
    ['there is none', reply.error(429, 'over_email_send_rate_limit')],
  ])('says the same about a recovery when %s', async (_, answer) => {
    server.current.on('recover', answer);
    await openForm('forgot-password');
    await type('forgot-password-email', 'ana@example.com');

    await press('forgot-password-submit');

    expect(await shown('forgot-password-sent')).toBeOnTheScreen();
    expect(screen.getByText(t.auth.forgotPassword.sentMessage)).toBeOnTheScreen();
  });
});

describe('opening the app with a session', () => {
  it('enters without Internet, with every section at hand', async () => {
    server.current.on('token:refresh_token', reply.offline);
    server.current.on('logout', reply.offline);
    await storeSession(fakeSession('old', -60));

    await open('/');

    // At once, without waiting for the network.
    expect(screen.getByTestId('explore-screen')).toBeOnTheScreen();
    await press('tab-activity');
    expect(screen.getByTestId('activity-screen')).toBeOnTheScreen();
    expect(missing('welcome-screen')).not.toBeOnTheScreen();
  });

  it('returns to the welcome screen when the server rejects the session', async () => {
    server.current.on('token:refresh_token', reply.error(400, 'refresh_token_not_found'));
    await storeSession(fakeSession('old', -60));

    await open('/');

    expect(await shown('welcome-screen')).toBeOnTheScreen();
    expect(missing('explore-screen')).not.toBeOnTheScreen();
    expect(storedItems().size).toBe(0);
  });
});

describe('the link of a password recovery', () => {
  /** Asks for the link from this phone, and returns it as the email would. */
  const askForLink = async () => {
    await openForm('forgot-password');
    await type('forgot-password-email', 'ana@example.com');
    await press('forgot-password-submit');
    await shown('forgot-password-sent');
    const redirect = new URL(server.current.callsTo('recover')[0]?.redirectTo ?? '');
    redirect.searchParams.set('code', code);
    return redirect.search;
  };

  const changePassword = async () => {
    await type('reset-password-password', 'battery staple');
    await type('reset-password-confirmation', 'battery staple');
    await press('reset-password-submit');
    expect(await shown('reset-password-done')).toBeOnTheScreen();
    await press('reset-password-continue');
    expect(await shown('explore-screen')).toBeOnTheScreen();
  };

  it('changes the password while the app is open, then enters', async () => {
    const search = await askForLink();

    await receiveLink(`trailquest://reset-password${search}`);

    expect(await shown('reset-password-password')).toBeOnTheScreen();
    await changePassword();
    expect(server.current.callsTo('user')[0]?.body).toMatchObject({
      password: 'battery staple',
    });
  });

  it('opens its screen when the link starts the app', async () => {
    const search = await askForLink();
    // The app is closed; what stays is the store of the device.
    await screen.unmount();

    await openLink(`trailquest://reset-password${search}`);

    expect(await shown('reset-password-password')).toBeOnTheScreen();
    await changePassword();
  });

  it('keeps the form to try again when the password is refused', async () => {
    const search = await askForLink();
    server.current.on('user', reply.error(422, 'same_password'));
    await receiveLink(`trailquest://reset-password${search}`);
    await shown('reset-password-password');
    await type('reset-password-password', 'battery staple');
    await type('reset-password-confirmation', 'battery staple');

    await press('reset-password-submit');

    expect(await shown('auth-failure')).toBeOnTheScreen();
    expect(screen.getByText(t.auth.failures['same-password'])).toBeOnTheScreen();
    expect(screen.getByTestId('reset-password-password')).toBeOnTheScreen();
  });

  it.each([
    'trailquest://reset-password?error=access_denied&error_code=otp_expired#error=access_denied&error_code=otp_expired&sb=',
    // A code that this phone did not ask for.
    `trailquest://reset-password?code=${code}`,
  ])('offers another one instead of %s', async (link) => {
    await openLink(link);

    expect(await shown('reset-password-invalid')).toBeOnTheScreen();
    expect(screen.getByText(t.auth.failures['invalid-link'])).toBeOnTheScreen();
    expect(missing('reset-password-password')).not.toBeOnTheScreen();
    await press('reset-password-request-another');
    expect(await shown('forgot-password-screen')).toBeOnTheScreen();
  });

  it('can be left by someone who is already in', async () => {
    await storeSession();
    await openLink('trailquest://reset-password?error=access_denied');

    await press('reset-password-home');

    expect(await shown('explore-screen')).toBeOnTheScreen();
  });

  it('lets someone who is already in sign out to ask for another one', async () => {
    await storeSession();
    await openLink('trailquest://reset-password?error=access_denied');
    await shown('reset-password-invalid');
    expect(screen.getByText(t.auth.resetPassword.signedInInvalid)).toBeOnTheScreen();

    await press('profile-sign-out');

    expect(await shown('reset-password-request-another')).toBeOnTheScreen();
    await press('reset-password-request-another');
    expect(await shown('forgot-password-screen')).toBeOnTheScreen();
    expect(storedItems().size).toBe(0);
  });

  it('says the same way out when someone already in has no Internet', async () => {
    const search = await askForLink();
    await screen.unmount();
    await storeSession();
    // The app starts again, and reads what the device has.
    resetAuth();
    server.current.on('token:pkce', reply.offline);

    await openLink(`trailquest://reset-password${search}`);

    await shown('reset-password-invalid');
    expect(screen.getByText(t.auth.resetPassword.signedInOffline)).toBeOnTheScreen();
    expect(screen.getByTestId('profile-sign-out')).toBeOnTheScreen();
  });
});

describe('the link that confirms an account', () => {
  it('enters the app on the phone that signed up', async () => {
    await openForm('sign-up');
    await fill('sign-up');
    await press('sign-up-submit');
    await shown('sign-up-sent');
    const redirect = new URL(server.current.callsTo('signup')[0]?.redirectTo ?? '');
    redirect.searchParams.set('code', code);

    await receiveLink(`trailquest://sign-in${redirect.search}`);

    expect(await shown('explore-screen')).toBeOnTheScreen();
  });

  it.each([
    'trailquest://sign-in?error=access_denied&error_code=otp_expired',
    `trailquest://sign-in?code=${code}`,
  ])('asks to sign in when %s does not work', async (link) => {
    await openLink(link);

    await waitFor(() => {
      expect(screen.getByText(t.auth.signIn.linkFailed)).toBeOnTheScreen();
    });
    expect(screen.getByTestId('sign-in-email')).toBeOnTheScreen();
  });

  it('lets someone whose link expired sign up again for another one', async () => {
    server.current.on('token:password', reply.error(400, 'email_not_confirmed'));
    await openLink('trailquest://sign-in?error=access_denied&error_code=otp_expired');
    await shown('sign-in-screen');
    await fill('sign-in');
    await press('sign-in-submit');
    expect(await shown('auth-failure')).toBeOnTheScreen();
    expect(screen.getByText(t.auth.failures['email-not-confirmed'])).toBeOnTheScreen();

    await press('sign-in-sign-up');
    await shown('sign-up-screen');
    await fill('sign-up');
    await press('sign-up-submit');

    expect(await shown('sign-up-sent')).toBeOnTheScreen();
    expect(server.current.callsTo('signup')).toHaveLength(1);
  });
});

describe('signing out', () => {
  beforeEach(() => storeSession());

  it('warns first about the runs that are not synced', async () => {
    unsynced.mockResolvedValue(2);
    await open('/profile');

    await press('profile-sign-out');

    expect(await shown('sign-out-warning')).toBeOnTheScreen();
    expect(screen.getByText(t.auth.signOut.unsyncedMessage)).toBeOnTheScreen();
    expect(storedItems().size).toBeGreaterThan(0);

    await press('sign-out-cancel');
    expect(missing('sign-out-warning')).not.toBeOnTheScreen();
    expect(screen.getByTestId('profile-screen')).toBeOnTheScreen();

    await press('profile-sign-out');
    await shown('sign-out-warning');
    await press('sign-out-anyway');
    expect(await shown('welcome-screen')).toBeOnTheScreen();
    expect(storedItems().size).toBe(0);
  });

  it('warns too when it cannot tell', async () => {
    unsynced.mockRejectedValue(new Error('the database is closed'));
    await open('/profile');

    await press('profile-sign-out');

    expect(await shown('sign-out-warning')).toBeOnTheScreen();
  });

  it('leaves at once without a network when everything is synced', async () => {
    server.current.on('logout', reply.offline);
    await open('/profile');

    await press('profile-sign-out');

    expect(await shown('welcome-screen')).toBeOnTheScreen();
    expect(missing('sign-out-warning')).not.toBeOnTheScreen();
    expect(storedItems().size).toBe(0);
  });
});
