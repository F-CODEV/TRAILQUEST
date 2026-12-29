import { EmptyState } from '@/components/molecules/empty-state';
import { ScreenTemplate } from '@/components/templates/screen-template';
import { useI18n } from '@/i18n/use-i18n';

export function ChallengesScreen() {
  const { t } = useI18n();

  return (
    <ScreenTemplate testID="challenges-screen" title={t.sections.challenges}>
      <EmptyState message={t.challenges.emptyMessage} title={t.challenges.emptyTitle} />
    </ScreenTemplate>
  );
}
