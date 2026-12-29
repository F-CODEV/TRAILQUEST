import { Stack, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { useSession } from '@/features/auth/presentation/use-session';
import { useI18n } from '@/i18n/use-i18n';
import { navigationTheme } from '@/theme/navigation-theme';
import { ThemeProvider, useTheme } from '@/theme/theme-provider';

export { ErrorScreen as ErrorBoundary } from '@/features/system/presentation/error-screen';

export default function RootLayout() {
  return (
    <ThemeProvider>
      <Navigator />
    </ThemeProvider>
  );
}

function Navigator() {
  const { scheme } = useTheme();
  const { t } = useI18n();
  const { signedIn } = useSession();

  return (
    <NavigationThemeProvider value={navigationTheme(scheme)}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        {/* The one place that protects the app: no screen checks the session. */}
        <Stack.Protected guard={signedIn} redirectTo="(auth)">
          <Stack.Screen name="(app)" />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn} redirectTo="(app)">
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        {/* A link of an email opens it with or without a session. */}
        <Stack.Screen
          name="reset-password"
          options={{ headerShown: true, title: t.auth.resetPassword.title }}
        />
        {/* The component catalog is internal: a release build cannot reach it. */}
        <Stack.Protected guard={__DEV__}>
          <Stack.Screen
            name="catalog"
            options={{ headerShown: true, title: t.catalog.title }}
          />
        </Stack.Protected>
      </Stack>
    </NavigationThemeProvider>
  );
}
