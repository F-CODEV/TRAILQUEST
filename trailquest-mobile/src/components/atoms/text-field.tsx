import { useState } from 'react';
import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { borderWidth, radius, spacing, touchTarget } from '@/theme/layout';
import { useTheme } from '@/theme/theme-provider';
import { textStyles } from '@/theme/typography';

export interface TextFieldProps extends Omit<
  TextInputProps,
  'accessibilityLabel' | 'editable' | 'placeholderTextColor' | 'style'
> {
  /** Accessible name. `FormField` also shows it. */
  readonly label: string;
  readonly invalid?: boolean;
  readonly disabled?: boolean;
}

export function TextField({
  label,
  invalid = false,
  disabled = false,
  onFocus,
  onBlur,
  ...props
}: TextFieldProps) {
  const { colors, scheme } = useTheme();
  const [focused, setFocused] = useState(false);
  const edge = invalid ? colors.lost : focused ? colors.ink : colors.line;

  return (
    <TextInput
      {...props}
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      editable={!disabled}
      keyboardAppearance={scheme}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      placeholderTextColor={colors.muted}
      style={[
        textStyles.body,
        styles.field,
        {
          color: disabled ? colors.muted : colors.ink,
          backgroundColor: disabled ? colors.surface : colors.ground,
          borderColor: edge,
          borderWidth: invalid || focused ? borderWidth.thick : borderWidth.thin,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  field: {
    minHeight: touchTarget.min,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.notice,
  },
});
