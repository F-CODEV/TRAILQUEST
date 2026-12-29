import { StyleSheet, View } from 'react-native';

import { borderWidth, radius, spacing } from '@/theme/layout';
import { useTheme } from '@/theme/theme-provider';

import { Button } from '../atoms/button';
import { Icon, type IconName } from '../atoms/icon';
import { Text } from '../atoms/text';
import { useAnnouncement } from '../use-announcement';

export type NoticeTone = 'info' | 'good' | 'weak' | 'lost';

/** The shape of the icon tells the tone too, not only its color. */
const icons: Readonly<Record<NoticeTone, IconName>> = {
  info: 'info',
  good: 'success',
  weak: 'warning',
  lost: 'error',
};

export interface Action {
  readonly label: string;
  readonly onPress: () => void;
}

export interface NoticeProps {
  readonly tone: NoticeTone;
  readonly message: string;
  readonly title?: string | undefined;
  readonly action?: Action | undefined;
  readonly testID?: string | undefined;
}

export function Notice({ tone, message, title, action, testID }: NoticeProps) {
  const { colors } = useTheme();
  const urgent = tone === 'weak' || tone === 'lost';
  const spoken = title === undefined ? message : `${title}. ${message}`;
  useAnnouncement(spoken, { onAppear: true });

  return (
    <View
      style={[styles.box, { backgroundColor: colors.surface, borderColor: colors[tone] }]}
      testID={testID}
    >
      {/* The text is one thing to a screen reader; the action stays apart. */}
      <View
        accessibilityLabel={spoken}
        accessibilityLiveRegion={urgent ? 'assertive' : 'polite'}
        accessibilityRole={urgent ? 'alert' : 'text'}
        accessible
        style={styles.body}
      >
        <Icon name={icons[tone]} tone={tone} />
        <View style={styles.texts}>
          {title !== undefined && <Text variant="button">{title}</Text>}
          <Text>{message}</Text>
        </View>
      </View>
      {action !== undefined && (
        <Button label={action.label} onPress={action.onPress} variant="secondary" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignSelf: 'stretch',
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: borderWidth.thin,
    borderRadius: radius.notice,
  },
  body: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  texts: { flex: 1, gap: spacing.xs },
});
