import { StyleSheet, View } from 'react-native';

import { borderWidth, radius, spacing } from '@/theme/layout';
import { useTheme } from '@/theme/theme-provider';

import { Icon, type IconName } from './icon';
import { Text } from './text';

export interface BadgeProps {
  /** A state is never told by color alone: the text is always there. */
  readonly label: string;
  readonly tone?: 'ink' | 'good' | 'weak' | 'lost' | 'info';
  readonly icon?: IconName | undefined;
  readonly testID?: string | undefined;
}

export function Badge({ label, tone = 'ink', icon, testID }: BadgeProps) {
  const { colors } = useTheme();

  return (
    <View
      accessibilityLabel={label}
      accessibilityRole="text"
      accessible
      style={[
        styles.badge,
        { backgroundColor: colors.surface, borderColor: colors[tone] },
      ]}
      testID={testID}
    >
      {icon !== undefined && <Icon name={icon} size="sm" tone={tone} />}
      <Text style={styles.label} tone={tone} variant="label">
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderWidth: borderWidth.thin,
    borderRadius: radius.notice,
  },
  label: { flexShrink: 1 },
});
