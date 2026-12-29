import { screen, userEvent } from '@testing-library/react-native';

import { renderWithTheme } from '../../../tests/render';
import { EmptyState } from './empty-state';

describe('EmptyState', () => {
  it('has a header and explains what is missing', async () => {
    await renderWithTheme(
      <EmptyState message="Your runs will appear here." title="No runs yet" />,
    );

    expect(screen.getByRole('header', { name: 'No runs yet' })).toBeOnTheScreen();
    expect(screen.getByText('Your runs will appear here.')).toBeOnTheScreen();
    expect(screen.queryByRole('button')).not.toBeOnTheScreen();
  });

  it('offers the way to fill it', async () => {
    const onPress = jest.fn();
    const user = userEvent.setup();
    await renderWithTheme(
      <EmptyState
        action={{ label: 'Start run', onPress }}
        message="Your runs will appear here."
        title="No runs yet"
      />,
    );

    await user.press(screen.getByRole('button', { name: 'Start run' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
