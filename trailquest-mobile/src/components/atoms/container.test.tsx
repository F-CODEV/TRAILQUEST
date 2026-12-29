import { screen } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { palettes } from '@/theme/colors';
import { radius } from '@/theme/layout';

import { renderWithTheme } from '../../../tests/render';
import { Container } from './container';
import { Text } from './text';

const scheme = jest.spyOn(ReactNative, 'useColorScheme');

describe('Container', () => {
  it.each(['light', 'dark'] as const)('is a surface in %s theme', async (name) => {
    scheme.mockReturnValue(name);

    await renderWithTheme(
      <Container testID="box" variant="panel">
        <Text>Inside</Text>
      </Container>,
    );

    expect(screen.getByTestId('box')).toHaveStyle({
      backgroundColor: palettes[name].surface,
      borderRadius: radius.panel,
    });
  });

  it('lets screen readers reach each thing inside', async () => {
    await renderWithTheme(
      <Container>
        <Text>Inside</Text>
      </Container>,
    );

    expect(screen.getByRole('text', { name: 'Inside' })).toBeOnTheScreen();
  });
});
