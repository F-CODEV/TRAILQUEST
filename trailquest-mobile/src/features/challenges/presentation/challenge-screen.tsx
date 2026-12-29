import { EmptyState } from '@/components/molecules/empty-state';
import { ScreenTemplate } from '@/components/templates/screen-template';
import { useI18n } from '@/i18n/use-i18n';

export function ChallengeScreen() {
  const { t } = useI18n();

  return (
    <ScreenTemplate edges={['left', 'right']} testID="challenge-screen">
      <EmptyState
        message={t.challenges.detailMessage}
        title={t.challenges.detailEmptyTitle}
      />
    </ScreenTemplate>
  );
}
