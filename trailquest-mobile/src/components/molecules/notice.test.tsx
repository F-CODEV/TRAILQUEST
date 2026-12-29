import { screen, userEvent } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { palettes } from '@/theme/colors';

import { renderWithTheme } from '../../../tests/render';
import { Notice } from './notice';

const announce = jest.spyOn(ReactNative.AccessibilityInfo, 'announceForAccessibility');
const scheme = jest.spyOn(ReactNative, 'useColorScheme');

describe('Notice', () => {
  beforeEach(() => {
    announce.mockClear();
  });

  it.each(['weak', 'lost'] as const)(
    'interrupts with a %s problem and reads it out',
    async (tone) => {
      await renderWithTheme(
        <Notice message="Move to open sky." title="Weak signal" tone={tone} />,
      );

      expect(
        screen.getByRole('alert', { name: 'Weak signal. Move to open sky.' }),
      ).toBeOnTheScreen();
      expect(announce).toHaveBeenCalledWith('Weak signal. Move to open sky.');
    },
  );

  it.each(['info', 'good'] as const)('tells %s news without alarm', async (tone) => {
    await renderWithTheme(<Notice message="Synced." title="Run saved" tone={tone} />);

    expect(screen.queryByRole('alert')).not.toBeOnTheScreen();
    expect(screen.getByRole('text', { name: 'Run saved. Synced.' })).toBeOnTheScreen();
  });

  it.each(['light', 'dark'] as const)('paints its box in %s theme', async (name) => {
    scheme.mockReturnValue(name);

    await renderWithTheme(<Notice message="Not synced." testID="notice" tone="lost" />);

    expect(screen.getByTestId('notice')).toHaveStyle({
      backgroundColor: palettes[name].surface,
      borderColor: palettes[name].lost,
    });
  });

  it('offers an action that a screen reader reaches by itself', async () => {
    const onPress = jest.fn();
    const user = userEvent.setup();
    await renderWithTheme(
      <Notice action={{ label: 'Retry', onPress }} message="Not synced." tone="lost" />,
    );

    await user.press(screen.getByRole('button', { name: 'Retry' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
