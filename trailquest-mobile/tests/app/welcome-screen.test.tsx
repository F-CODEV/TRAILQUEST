import { render, screen, userEvent } from '@testing-library/react-native';
import Storage from 'expo-sqlite/kv-store';

import WelcomeScreen from '@/app/(auth)/welcome';
import type { DeviceLocale } from '@/i18n/locale';
import { ThemeProvider } from '@/theme/theme-provider';

const mockUseLocales = jest.fn<DeviceLocale[], []>();
jest.mock('expo-localization', () => ({ useLocales: () => mockUseLocales() }));

const speak = (languageCode: 'es' | 'en') => {
  mockUseLocales.mockReturnValue([
    { languageCode, languageTag: languageCode, measurementSystem: 'metric' },
  ]);
};

const renderWelcome = () => render(<WelcomeScreen />, { wrapper: ThemeProvider });

describe('WelcomeScreen', () => {
  beforeEach(() => {
    Storage.clearSync();
    speak('en');
  });

  it('shows the product name as the screen header', async () => {
    await renderWelcome();

    expect(screen.getByRole('header', { name: 'TrailQuest' })).toBeOnTheScreen();
  });

  it.each([
    ['es', 'Corre. Explora. Compite. Gana.', 'Oscuro'],
    ['en', 'Run. Explore. Compete. Earn.', 'Dark'],
  ] as const)('speaks the %s language of the device', async (code, tagline, dark) => {
    speak(code);

    await renderWelcome();

    expect(screen.getByText(tagline)).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: dark })).toBeOnTheScreen();
  });

  it('lets the user set the theme by hand', async () => {
    const user = userEvent.setup();
    await renderWelcome();
    expect(screen.getByRole('radio', { name: 'System' })).toBeChecked();

    await user.press(screen.getByRole('radio', { name: 'Dark' }));

    expect(screen.getByRole('radio', { name: 'Dark' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'System' })).not.toBeChecked();
  });
});
