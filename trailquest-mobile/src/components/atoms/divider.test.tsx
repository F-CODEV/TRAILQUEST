import { screen } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { palettes } from '@/theme/colors';

import { renderWithTheme } from '../../../tests/render';
import { Divider } from './divider';

const scheme = jest.spyOn(ReactNative, 'useColorScheme');

describe('Divider', () => {
  it.each(['light', 'dark'] as const)(
    'is a line that screen readers skip, in %s theme',
    async (name) => {
      scheme.mockReturnValue(name);

      await renderWithTheme(<Divider testID="divider" />);

      expect(screen.queryByTestId('divider')).not.toBeOnTheScreen();
      expect(screen.getByTestId('divider', { includeHiddenElements: true })).toHaveStyle({
        backgroundColor: palettes[name].line,
      });
    },
  );
});
