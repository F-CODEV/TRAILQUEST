import { StyleSheet, View } from 'react-native';

import { spacing } from '@/theme/layout';

import type { Action } from '../action';
import { Button } from '../atoms/button';
import { Icon, type IconName } from '../atoms/icon';
import { Text } from '../atoms/text';

export interface EmptyStateProps {
  readonly title: string;
  readonly message: string;
  readonly icon?: IconName;
  readonly action?: Action | undefined;
  readonly testID?: string | undefined;
}

export function EmptyState({
  title,
  message,
  icon = 'empty',
  action,
  testID,
}: EmptyStateProps) {
  return (
    <View style={styles.box} testID={testID}>
      <Icon name={icon} size="lg" tone="muted" />
      <Text accessibilityRole="header" style={styles.text} variant="heading">
        {title}
      </Text>
      <Text style={styles.text} tone="muted">
        {message}
      </Text>
      {action !== undefined && <Button label={action.label} onPress={action.onPress} />}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xxxl,
  },
  text: { textAlign: 'center' },
});
