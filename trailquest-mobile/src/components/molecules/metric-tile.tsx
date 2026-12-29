import { Container } from '../atoms/container';
import { Text } from '../atoms/text';

export interface MetricTileProps {
  readonly label: string;
  /** Already formatted, with its unit: see `core/format`. */
  readonly value: string;
  /** What a screen reader says when `value` is a placeholder such as a dash. */
  readonly spokenValue?: string | undefined;
  /** `hero` for the one figure that matters most on a screen. */
  readonly size?: 'regular' | 'hero';
  readonly testID?: string | undefined;
}

export function MetricTile({
  label,
  value,
  spokenValue,
  size = 'regular',
  testID,
}: MetricTileProps) {
  return (
    <Container
      accessibilityLabel={`${label}: ${spokenValue ?? value}`}
      accessibilityRole="text"
      accessible
      testID={testID}
    >
      <Text tone="muted" variant="label">
        {label}
      </Text>
      <Text variant={size === 'hero' ? 'metricHero' : 'metric'}>{value}</Text>
    </Container>
  );
}
