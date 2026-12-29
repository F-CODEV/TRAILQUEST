import { screen } from '@testing-library/react-native';

import { textStyles } from '@/theme/typography';

import { renderWithTheme } from '../../../tests/render';
import { MetricTile } from './metric-tile';

describe('MetricTile', () => {
  it('is read as one thing: what it measures and how much', async () => {
    await renderWithTheme(<MetricTile label="Pace" testID="pace" value="5:30 /km" />);

    expect(screen.getByTestId('pace')).toHaveAccessibleName('Pace: 5:30 /km');
    expect(screen.getByTestId('pace')).toHaveProp('accessibilityRole', 'text');
    expect(screen.getByTestId('pace')).toHaveProp('accessible', true);
    expect(screen.getByText('5:30 /km')).toHaveStyle(textStyles.metric);
  });

  it('says what a placeholder means instead of reading it', async () => {
    await renderWithTheme(
      <MetricTile label="Pace" spokenValue="no data" testID="pace" value="–:––" />,
    );

    expect(screen.getByTestId('pace')).toHaveAccessibleName('Pace: no data');
  });

  it('can show the figure that matters most', async () => {
    await renderWithTheme(<MetricTile label="Distance" size="hero" value="5.24 km" />);

    expect(screen.getByText('5.24 km')).toHaveStyle(textStyles.metricHero);
  });
});
