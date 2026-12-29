import { screen } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import type { DeviceLocale } from '@/i18n/locale';

import { renderWithTheme } from '../../../tests/render';
import { ConnectionStatus } from './connection-status';

const mockUseLocales = jest.fn<DeviceLocale[], []>();
jest.mock('expo-localization', () => ({ useLocales: () => mockUseLocales() }));

const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');

describe('ConnectionStatus', () => {
  beforeEach(() => {
    announce.mockClear();
    mockUseLocales.mockReturnValue([
      { languageCode: 'en', languageTag: 'en', measurementSystem: 'metric' },
    ]);
  });

  it.each([
    [true, 'Online'],
    [false, 'Offline'],
  ])('says in words whether there is connection: %s', async (online, label) => {
    await renderWithTheme(<ConnectionStatus online={online} testID="connection" />);

    expect(screen.getByTestId('connection')).toHaveAccessibleName(label);
    expect(screen.getByTestId('connection')).toHaveProp('accessibilityRole', 'text');
    expect(screen.getByText(label)).toBeOnTheScreen();
  });

  it('speaks the language of the device', async () => {
    mockUseLocales.mockReturnValue([
      { languageCode: 'es', languageTag: 'es', measurementSystem: 'metric' },
    ]);

    await renderWithTheme(<ConnectionStatus online={false} />);

    expect(screen.getByText('Sin conexión')).toBeOnTheScreen();
  });

  it('reads out a change, not the state it starts with', async () => {
    const view = await renderWithTheme(<ConnectionStatus online />);
    expect(announce).not.toHaveBeenCalled();

    await view.rerender(<ConnectionStatus online={false} />);

    expect(announce).toHaveBeenCalledWith('Offline');
  });
});
