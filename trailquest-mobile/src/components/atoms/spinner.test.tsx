import { screen } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { palettes } from '@/theme/colors';

import { renderWithTheme } from '../../../tests/render';
import { Spinner } from './spinner';

const scheme = jest.spyOn(ReactNative, 'useColorScheme');

describe('Spinner', () => {
  it('is a busy progress indicator with a name', async () => {
    await renderWithTheme(<Spinner label="Loading" />);

    expect(screen.getByRole('progressbar', { name: 'Loading' })).toBeBusy();
  });

  it('is hidden from screen readers inside something that already says it', async () => {
    await renderWithTheme(<Spinner testID="spinner" />);

    expect(screen.queryByTestId('spinner')).not.toBeOnTheScreen();
    expect(
      screen.getByTestId('spinner', { includeHiddenElements: true }),
    ).toBeOnTheScreen();
  });

  it.each(['light', 'dark'] as const)('turns in the ink of %s theme', async (name) => {
    scheme.mockReturnValue(name);

    await renderWithTheme(<Spinner label="Loading" />);

    const [indicator] = screen.getByRole('progressbar').children;
    expect(indicator).toHaveProp('color', palettes[name].ink);
  });
});
