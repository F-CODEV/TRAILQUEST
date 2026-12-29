import { EmptyState } from '@/components/molecules/empty-state';
import { ScreenTemplate } from '@/components/templates/screen-template';
import { useI18n } from '@/i18n/use-i18n';

export function TeamsScreen() {
  const { t } = useI18n();

  return (
    <ScreenTemplate testID="teams-screen" title={t.sections.teams}>
      <EmptyState message={t.teams.emptyMessage} title={t.teams.emptyTitle} />
    </ScreenTemplate>
  );
}
