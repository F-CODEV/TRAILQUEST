import { EmptyState } from '@/components/molecules/empty-state';
import { ScreenTemplate } from '@/components/templates/screen-template';
import { useI18n } from '@/i18n/use-i18n';

export function TeamScreen() {
  const { t } = useI18n();

  return (
    <ScreenTemplate edges={['left', 'right']} testID="team-screen">
      <EmptyState message={t.teams.detailMessage} title={t.teams.detailEmptyTitle} />
    </ScreenTemplate>
  );
}
