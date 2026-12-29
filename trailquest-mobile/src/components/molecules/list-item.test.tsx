import { screen, userEvent } from '@testing-library/react-native';

import { touchTarget } from '@/theme/layout';

import { renderWithTheme, setTextScale } from '../../../tests/render';
import { ListItem } from './list-item';

describe('ListItem', () => {
  beforeEach(() => {
    setTextScale(1);
  });

  it.each([
    { fontScale: 1, place: 'beside', stacked: false },
    { fontScale: 2, place: 'under', stacked: true },
  ])(
    'puts the short value $place the title at a text scale of $fontScale',
    async ({ fontScale, stacked }) => {
      setTextScale(fontScale);

      await renderWithTheme(
        <ListItem
          icon="success"
          onPress={jest.fn()}
          title="River loop"
          trailing="Being checked"
        />,
      );

      // Sharing the column of the title, the value takes none of its width.
      const column = screen.getByText('River loop').parent;
      expect(screen.getByText('Being checked').parent === column).toBe(stacked);
    },
  );

  it('is a button named by all it says when it opens something', async () => {
    const onPress = jest.fn();
    const user = userEvent.setup();
    await renderWithTheme(
      <ListItem
        onPress={onPress}
        subtitle="5.2 km"
        title="River loop"
        trailing="Verified"
      />,
    );
    const item = screen.getByRole('button', { name: 'River loop, 5.2 km, Verified' });

    await user.press(item);

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(item).toBeEnabled();
    expect(item).toHaveStyle({ minHeight: touchTarget.min });
  });

  it('ignores presses while disabled', async () => {
    const onPress = jest.fn();
    const user = userEvent.setup();
    await renderWithTheme(<ListItem disabled onPress={onPress} title="River loop" />);

    await user.press(screen.getByRole('button', { name: 'River loop' }));

    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'River loop' })).toBeDisabled();
  });

  it('is plain information when it opens nothing', async () => {
    await renderWithTheme(
      <ListItem subtitle="5.2 km" testID="item" title="River loop" />,
    );

    expect(screen.queryByRole('button')).not.toBeOnTheScreen();
    expect(screen.getByTestId('item')).toHaveAccessibleName('River loop, 5.2 km');
    expect(screen.getByTestId('item')).toHaveProp('accessibilityRole', 'text');
    expect(screen.getByTestId('item')).toHaveProp('accessible', true);
  });
});
