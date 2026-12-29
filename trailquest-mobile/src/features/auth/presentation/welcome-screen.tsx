import { router } from 'expo-router';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/atoms/button';
import { Text } from '@/components/atoms/text';
import { ScreenTemplate } from '@/components/templates/screen-template';
import { ThemePicker } from '@/features/settings/presentation/theme-picker';
import { useI18n } from '@/i18n/use-i18n';

/** What someone without a session sees. */
export function WelcomeScreen() {
  const { t } = useI18n();

  return (
    <ScreenTemplate
      centered
      edges={['top', 'bottom', 'left', 'right']}
      testID="welcome-screen"
    >
      <Text accessibilityRole="header" style={styles.text} variant="title">
        {t.appName}
      </Text>
      <Text style={styles.text} tone="muted">
        {t.welcome.tagline}
      </Text>
      <Button
        label={t.welcome.signUp}
        onPress={() => {
          router.push('/sign-up');
        }}
        testID="welcome-sign-up"
      />
      <Button
        label={t.welcome.signIn}
        onPress={() => {
          router.push('/sign-in');
        }}
        testID="welcome-sign-in"
        variant="secondary"
      />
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
    </ScreenTemplate>
  );
}

const styles = StyleSheet.create({
  text: { textAlign: 'center' },
});
