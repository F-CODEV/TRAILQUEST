import { StyleSheet, View } from 'react-native';

import { spacing } from '@/theme/layout';

import { Icon } from '../atoms/icon';
import { Text } from '../atoms/text';
import { TextField, type TextFieldProps } from '../atoms/text-field';
import { useAnnouncement } from '../use-announcement';

export interface FormFieldProps extends Omit<TextFieldProps, 'invalid'> {
  /** Why the value is not accepted, already translated. */
  readonly error?: string | undefined;
}

export function FormField({ error, label, accessibilityHint, ...props }: FormFieldProps) {
  useAnnouncement(error);

  return (
    <View style={styles.field}>
      {/* The field is named by the label: reading it twice would only be noise. */}
      <Text
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        tone="muted"
        variant="label"
      >
        {label}
      </Text>
      <TextField
        {...props}
        accessibilityHint={error ?? accessibilityHint}
        invalid={error !== undefined}
        label={label}
      />
      {/* Always there, so that Android notices what appears inside. */}
      <View accessibilityLiveRegion="polite">
        {error !== undefined && (
          <View
            accessibilityLabel={error}
            accessibilityRole="alert"
            accessible
            style={styles.error}
          >
            <Icon name="error" size="sm" tone="lost" />
            <Text style={styles.message} tone="lost" variant="label">
              {error}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { alignSelf: 'stretch', gap: spacing.xs },
  error: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  message: { flexShrink: 1 },
});
