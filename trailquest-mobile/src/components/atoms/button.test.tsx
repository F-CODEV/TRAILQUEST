import { screen, userEvent } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { palettes } from '@/theme/colors';
import { touchTarget } from '@/theme/layout';

import { renderWithTheme } from '../../../tests/render';
import { Button } from './button';

const scheme = jest.spyOn(ReactNative, 'useColorScheme');

describe('Button', () => {
  beforeEach(() => {
    scheme.mockReturnValue('light');
  });

  it('is pressed by its name', async () => {
    const onPress = jest.fn();
    const user = userEvent.setup();
    await renderWithTheme(<Button label="Start run" onPress={onPress} />);

    await user.press(screen.getByRole('button', { name: 'Start run' }));

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Start run' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Start run' })).not.toBeBusy();
  });

  it('has a touch area of at least 48', async () => {
    await renderWithTheme(<Button label="Start run" onPress={jest.fn()} />);

    expect(screen.getByRole('button')).toHaveStyle({
      minHeight: touchTarget.min,
      minWidth: touchTarget.min,
    });
    expect(touchTarget.min).toBeGreaterThanOrEqual(48);
  });

  it('keeps its name and ignores presses while loading', async () => {
    const onPress = jest.fn();
    const user = userEvent.setup();
    await renderWithTheme(<Button label="Save" loading onPress={onPress} />);

    await user.press(screen.getByRole('button', { name: 'Save' }));

    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Save' })).toBeBusy();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });

  it('ignores presses while disabled', async () => {
    const onPress = jest.fn();
    const user = userEvent.setup();
    await renderWithTheme(<Button disabled label="Save" onPress={onPress} />);

    await user.press(screen.getByRole('button', { name: 'Save' }));

    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    expect(screen.getByText('Save')).toHaveStyle({ color: palettes.light.muted });
  });

  it.each([
    ['primary', 'onPrimary', 'primary'],
    ['accent', 'onAccent', 'accent'],
    ['secondary', 'ink', 'ground'],
    ['destructive', 'lost', 'ground'],
  ] as const)('paints the %s variant in both themes', async (variant, text, fill) => {
    for (const name of ['light', 'dark'] as const) {
      scheme.mockReturnValue(name);

      const view = await renderWithTheme(
        <Button label="Discard" onPress={jest.fn()} variant={variant} />,
      );

      expect(screen.getByText('Discard')).toHaveStyle({ color: palettes[name][text] });
      expect(screen.getByRole('button')).toHaveStyle({
        backgroundColor: palettes[name][fill],
      });
      await view.unmount();
    }
  });
});
