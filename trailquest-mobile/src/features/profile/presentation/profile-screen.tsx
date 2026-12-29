import { ScreenTemplate } from '@/components/templates/screen-template';
import { SignOut } from '@/features/auth/presentation/sign-out';
import { ThemePicker } from '@/features/settings/presentation/theme-picker';
import { useI18n } from '@/i18n/use-i18n';

export function ProfileScreen() {
  const { t } = useI18n();

  return (
    <ScreenTemplate testID="profile-screen" title={t.sections.profile}>
      <ThemePicker />
      <SignOut />
    </ScreenTemplate>
  );
}
