import { screen } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { palettes } from '@/theme/colors';
import { metricHeroMinimumSize, textStyles } from '@/theme/typography';

import { renderWithTheme, setTextScale } from '../../../tests/render';
import { Text } from './text';

const scheme = jest.spyOn(ReactNative, 'useColorScheme');

describe('Text', () => {
  beforeEach(() => {
    scheme.mockReturnValue('light');
    setTextScale(1);
  });

  it('is read by its content and keeps the role it is given', async () => {
    await renderWithTheme(
      <Text accessibilityRole="header" variant="title">
        TrailQuest
      </Text>,
    );

    expect(screen.getByRole('header', { name: 'TrailQuest' })).toHaveStyle(
      textStyles.title,
    );
  });

  it.each(['light', 'dark'] as const)('paints its tone in %s theme', async (name) => {
    scheme.mockReturnValue(name);

    await renderWithTheme(<Text tone="muted">Pace</Text>);

    expect(screen.getByText('Pace')).toHaveStyle({ color: palettes[name].muted });
  });

  it('grows with the text size of the device', async () => {
    await renderWithTheme(<Text>Pace</Text>);

    expect(screen.getByText('Pace').props['allowFontScaling']).not.toBe(false);
    expect(screen.getByText('Pace').props['maxFontSizeMultiplier']).toBeUndefined();
  });

  it.each([1, 2])(
    'shrinks the hero figure to fit, down to its minimum, at text size %s',
    async (fontScale) => {
      setTextScale(fontScale);

      await renderWithTheme(<Text variant="metricHero">5.24 km</Text>);

      expect(screen.getByText('5.24 km')).toHaveProp('adjustsFontSizeToFit', true);
      expect(screen.getByText('5.24 km')).toHaveProp('numberOfLines', 1);
      expect(screen.getByText('5.24 km')).toHaveProp(
        'minimumFontScale',
        metricHeroMinimumSize / (116 * fontScale),
      );
    },
  );
});
