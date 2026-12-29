import { Button } from '@/components/atoms/button';
import { ScreenTemplate } from '@/components/templates/screen-template';
import { sessionStore } from '@/features/auth/application/session-store';
import { ThemePicker } from '@/features/settings/presentation/theme-picker';
import { useI18n } from '@/i18n/use-i18n';

export function ProfileScreen() {
  const { t } = useI18n();

  return (
    <ScreenTemplate testID="profile-screen" title={t.sections.profile}>
      <ThemePicker />
      <Button
        label={t.profile.signOut}
        onPress={sessionStore.signOut}
        testID="profile-sign-out"
        variant="secondary"
      />
    </ScreenTemplate>
  );
}
