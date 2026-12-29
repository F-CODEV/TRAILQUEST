import { Pressable, StyleSheet } from 'react-native';

import type { ColorToken } from '@/theme/colors';
import {
  borderWidth,
  pressedOpacity,
  radius,
  spacing,
  touchTarget,
} from '@/theme/layout';
import { useTheme } from '@/theme/theme-provider';

import { Icon, type IconName } from './icon';
import { Spinner } from './spinner';
import { Text } from './text';

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'destructive';

interface Look {
  readonly fill: ColorToken;
  readonly content: ColorToken;
  readonly edge: ColorToken;
}

const looks: Readonly<Record<ButtonVariant, Look>> = {
  primary: { fill: 'primary', content: 'onPrimary', edge: 'primary' },
  /** Only to start a run. */
  accent: { fill: 'accent', content: 'onAccent', edge: 'accent' },
  secondary: { fill: 'ground', content: 'ink', edge: 'primary' },
  destructive: { fill: 'ground', content: 'lost', edge: 'lost' },
};

const disabledLook: Look = { fill: 'surface', content: 'muted', edge: 'line' };

export interface ButtonProps {
  readonly label: string;
  readonly onPress: () => void;
  readonly variant?: ButtonVariant;
  readonly icon?: IconName | undefined;
  /** The action is running: it shows a spinner and cannot be pressed again. */
  readonly loading?: boolean;
  readonly disabled?: boolean;
  readonly testID?: string | undefined;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  testID,
}: ButtonProps) {
  const { colors } = useTheme();
  const { fill, content, edge } = disabled ? disabledLook : looks[variant];
  const blocked = disabled || loading;

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled: blocked, busy: loading }}
      disabled={blocked}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colors[fill], borderColor: colors[edge] },
        pressed && styles.pressed,
      ]}
      testID={testID}
    >
      {loading ? (
        <Spinner tone={content} />
      ) : (
        icon !== undefined && <Icon name={icon} tone={content} />
      )}
      <Text style={styles.label} tone={content} variant="button">
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: touchTarget.min,
    minWidth: touchTarget.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderWidth: borderWidth.thin,
    borderRadius: radius.button,
  },
  pressed: { opacity: pressedOpacity },
  label: { flexShrink: 1, textAlign: 'center' },
});
