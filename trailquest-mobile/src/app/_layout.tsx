import { Stack, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { useI18n } from '@/i18n/use-i18n';
import { navigationTheme } from '@/theme/navigation-theme';
import { ThemeProvider, useTheme } from '@/theme/theme-provider';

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

  return (
    <NavigationThemeProvider value={navigationTheme(scheme)}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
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
