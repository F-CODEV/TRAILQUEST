import { screen } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { palettes } from '@/theme/colors';

import { renderWithTheme } from '../../../tests/render';
import { Badge } from './badge';

const scheme = jest.spyOn(ReactNative, 'useColorScheme');

describe('Badge', () => {
  it.each(['light', 'dark'] as const)('says its text in %s theme', async (name) => {
    scheme.mockReturnValue(name);

    await renderWithTheme(
      <Badge icon="success" label="Verified" testID="badge" tone="good" />,
    );

    expect(screen.getByTestId('badge')).toHaveAccessibleName('Verified');
    expect(screen.getByTestId('badge')).toHaveProp('accessibilityRole', 'text');
    expect(screen.getByText('Verified')).toHaveStyle({ color: palettes[name].good });
  });
});
