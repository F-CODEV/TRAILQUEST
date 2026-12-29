import { StyleSheet, View, type ViewProps } from 'react-native';

import { borderWidth, radius, spacing } from '@/theme/layout';
import { useTheme } from '@/theme/theme-provider';

export interface ContainerProps extends ViewProps {
  /** `card` groups related things; `panel` is the large sheet over a screen. */
  readonly variant?: 'card' | 'panel';
}

export function Container({ variant = 'card', style, ...props }: ContainerProps) {
  const { colors } = useTheme();

  return (
    <View
      {...props}
      style={[
        styles.base,
        styles[variant],
        { backgroundColor: colors.surface, borderColor: colors.line },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'stretch',
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: borderWidth.thin,
  },
  card: { borderRadius: radius.notice },
  panel: { borderRadius: radius.panel },
});
