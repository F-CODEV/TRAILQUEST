import { screen } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { palettes } from '@/theme/colors';
import { iconSize } from '@/theme/layout';

import { renderWithTheme, setTextScale } from '../../../tests/render';
import { Icon } from './icon';

const scheme = jest.spyOn(ReactNative, 'useColorScheme');

describe('Icon', () => {
  beforeEach(() => {
    setTextScale(1);
  });

  it('is an image with a name when it says something by itself', async () => {
    await renderWithTheme(<Icon label="No connection" name="offline" />);

    expect(screen.getByRole('img', { name: 'No connection' })).toBeOnTheScreen();
  });

  it('is hidden from screen readers when it only decorates', async () => {
    await renderWithTheme(<Icon name="offline" testID="icon" />);

    expect(screen.queryByTestId('icon')).not.toBeOnTheScreen();
    expect(screen.getByTestId('icon', { includeHiddenElements: true })).toBeOnTheScreen();
  });

  it.each(['light', 'dark'] as const)('paints its symbol in %s theme', async (name) => {
    scheme.mockReturnValue(name);

    await renderWithTheme(<Icon label="Info" name="info" testID="icon" />);

    const [symbol] = screen.getByTestId('icon').children;
    expect(symbol).toHaveProp('tintColor', palettes[name].ink);
  });

  it('grows with the text size of the device', async () => {
    setTextScale(2);

    await renderWithTheme(<Icon label="Info" name="info" testID="icon" />);

    expect(screen.getByTestId('icon')).toHaveStyle({
      width: iconSize.md * 2,
      height: iconSize.md * 2,
    });
  });

  it('keeps its size where the space cannot grow', async () => {
    setTextScale(2);

    await renderWithTheme(<Icon fixed label="Info" name="info" testID="icon" />);

    expect(screen.getByTestId('icon')).toHaveStyle({
      width: iconSize.md,
      height: iconSize.md,
    });
  });
});
