import { ActivityIndicator, View } from 'react-native';

import type { ColorToken } from '@/theme/colors';
import { useTheme } from '@/theme/theme-provider';

export interface SpinnerProps {
  /** What is loading. Leave it out only inside a control that already says it is busy. */
  readonly label?: string | undefined;
  readonly tone?: ColorToken;
  readonly testID?: string | undefined;
}

export function Spinner({ label, tone = 'ink', testID }: SpinnerProps) {
  const { colors } = useTheme();

  return (
    <View
      {...(label === undefined
        ? { 'aria-hidden': true }
        : {
            accessible: true,
            accessibilityRole: 'progressbar',
            accessibilityLabel: label,
            accessibilityState: { busy: true },
          })}
      testID={testID}
    >
      <ActivityIndicator color={colors[tone]} />
    </View>
  );
}
