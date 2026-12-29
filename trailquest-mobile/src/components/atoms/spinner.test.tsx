import { screen } from '@testing-library/react-native';

import { renderWithTheme } from '../../../tests/render';
import { Spinner } from './spinner';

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
});
