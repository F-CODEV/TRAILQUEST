import { Stack } from 'expo-router';

import { useI18n } from '@/i18n/use-i18n';

/** A link to a detail still puts the list under it, so that back goes there. */
export const unstable_settings = { anchor: 'index' };

export default function ChallengesLayout() {
  const { t } = useI18n();

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen
        name="[id]"
        options={{ headerShown: true, title: t.challenges.detailTitle }}
      />
    </Stack>
  );
}
