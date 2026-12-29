import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { largeTextScale, pressedOpacity, spacing, touchTarget } from '@/theme/layout';

import { Icon, type IconName } from '../atoms/icon';
import { Text } from '../atoms/text';

export interface ListItemProps {
  readonly title: string;
  readonly subtitle?: string | undefined;
  /** A short value at the end of the row. */
  readonly trailing?: string | undefined;
  readonly icon?: IconName | undefined;
  /** With it the row is a button that opens something. */
  readonly onPress?: (() => void) | undefined;
  readonly disabled?: boolean;
  readonly testID?: string | undefined;
}

export function ListItem({
  title,
  subtitle,
  trailing,
  icon,
  onPress,
  disabled = false,
  testID,
}: ListItemProps) {
  const name = [title, subtitle, trailing].filter(Boolean).join(', ');
  const tone = disabled ? 'muted' : 'ink';
  const { fontScale } = useWindowDimensions();
  // Beside large text, the value would leave the title only a few letters per line.
  const stacked = fontScale >= largeTextScale;
  const value = trailing !== undefined && (
    <Text style={!stacked && styles.trailing} tone="muted" variant="label">
      {trailing}
    </Text>
  );

  const content = (
    <>
      {icon !== undefined && <Icon name={icon} tone={tone} />}
      <View style={styles.texts}>
        <Text tone={tone}>{title}</Text>
        {subtitle !== undefined && (
          <Text tone="muted" variant="label">
            {subtitle}
          </Text>
        )}
        {stacked && value}
      </View>
      {!stacked && value}
    </>
  );

  if (onPress === undefined) {
    return (
      <View
        accessibilityLabel={name}
        accessibilityRole="text"
        accessible
        style={styles.row}
        testID={testID}
      >
        {content}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityLabel={name}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      testID={testID}
    >
      {content}
      <Icon name="chevron" size="sm" tone="muted" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    alignSelf: 'stretch',
    minHeight: touchTarget.min,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  pressed: { opacity: pressedOpacity },
  texts: { flex: 1 },
  trailing: { flexShrink: 1, textAlign: 'right' },
});
