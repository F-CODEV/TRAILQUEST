import { router } from 'expo-router';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/atoms/button';
import { Text } from '@/components/atoms/text';
import { ScreenTemplate } from '@/components/templates/screen-template';
import { ThemePicker } from '@/features/settings/presentation/theme-picker';
import { useI18n } from '@/i18n/use-i18n';

import { sessionStore } from '../application/session-store';

/** What someone without a session sees. Sign up and sign in arrive in H1-09. */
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
      <ThemePicker />
      {__DEV__ && (
        <>
          {/* Until H1-09 there are no accounts: this opens the app to work on it. */}
          <Button
            label={t.welcome.devSignIn}
            onPress={sessionStore.signIn}
            testID="dev-sign-in"
          />
          <Button
            label={t.catalog.open}
            onPress={() => {
              router.push('/catalog');
            }}
            testID="open-catalog"
            variant="secondary"
          />
        </>
      )}
    </ScreenTemplate>
  );
}

const styles = StyleSheet.create({
  text: { textAlign: 'center' },
});
