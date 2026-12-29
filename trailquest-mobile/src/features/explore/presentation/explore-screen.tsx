import { EmptyState } from '@/components/molecules/empty-state';
import { ScreenTemplate } from '@/components/templates/screen-template';
import { useI18n } from '@/i18n/use-i18n';

export function ExploreScreen() {
  const { t } = useI18n();

  return (
    <ScreenTemplate testID="explore-screen" title={t.sections.explore}>
      <EmptyState message={t.explore.emptyMessage} title={t.explore.emptyTitle} />
    </ScreenTemplate>
  );
}
