import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { screenMargin, spacing } from '@/theme/layout';
import { useTheme } from '@/theme/theme-provider';

import { Text } from '../atoms/text';

export interface ScreenTemplateProps {
  readonly children: ReactNode;
  /** Leave it out when the navigator already shows a header. */
  readonly title?: string | undefined;
  /** Puts the content in the middle of the screen. */
  readonly centered?: boolean;
  /** The sides that no navigator bar covers. */
  readonly edges?: readonly Edge[];
  readonly testID?: string | undefined;
}

/** A screen that scrolls, so that large text never leaves content out of reach. */
export function ScreenTemplate({
  children,
  title,
  centered = false,
  edges = ['top', 'left', 'right'],
  testID,
}: ScreenTemplateProps) {
  const { colors } = useTheme();

  return (
    <SafeAreaView
      edges={edges}
      style={[styles.screen, { backgroundColor: colors.ground }]}
      testID={testID}
    >
      <ScrollView contentContainerStyle={[styles.content, centered && styles.centered]}>
        {title !== undefined && (
          <Text accessibilityRole="header" variant="title">
            {title}
          </Text>
        )}
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    flexGrow: 1,
    gap: spacing.lg,
    paddingHorizontal: screenMargin,
    paddingVertical: spacing.lg,
  },
  centered: { alignItems: 'center', justifyContent: 'center' },
});
