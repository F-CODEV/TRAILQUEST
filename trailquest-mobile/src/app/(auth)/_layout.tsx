import { Stack } from 'expo-router';

import { useI18n } from '@/i18n/use-i18n';

/** A link that opens a form still puts the welcome screen under it. */
export const unstable_settings = { anchor: 'welcome' };

export default function AuthLayout() {
  const { t } = useI18n();

  return (
    <Stack>
      <Stack.Screen name="welcome" options={{ headerShown: false, title: t.appName }} />
      <Stack.Screen name="sign-in" options={{ title: t.auth.signIn.title }} />
      <Stack.Screen name="sign-up" options={{ title: t.auth.signUp.title }} />
      <Stack.Screen
        name="forgot-password"
        options={{ title: t.auth.forgotPassword.title }}
      />
    </Stack>
  );
}
