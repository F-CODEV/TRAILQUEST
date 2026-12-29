import { router } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/atoms/button';
import { ThemePicker } from '@/features/settings/presentation/theme-picker';
import { useI18n } from '@/i18n/use-i18n';
import { screenMargin, spacing } from '@/theme/layout';
import { useTheme } from '@/theme/theme-provider';
import { textStyles } from '@/theme/typography';

/** Placeholder until the five sections exist (H1-08). */
export function HomeScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();

  return (
    <SafeAreaView
      style={[styles.screen, { backgroundColor: colors.ground }]}
      testID="home-screen"
    >
      <Text accessibilityRole="header" style={[textStyles.title, { color: colors.ink }]}>
        {t.appName}
      </Text>
      <Text style={[textStyles.body, { color: colors.muted }]}>{t.home.tagline}</Text>
      <ThemePicker />
      {__DEV__ && (
        <Button
          label={t.catalog.open}
          onPress={() => {
            router.push('/catalog');
          }}
          testID="open-catalog"
          variant="secondary"
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    paddingHorizontal: screenMargin,
  },
});
