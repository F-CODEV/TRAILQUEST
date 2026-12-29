import { EmptyState } from '@/components/molecules/empty-state';
import { ScreenTemplate } from '@/components/templates/screen-template';
import { useI18n } from '@/i18n/use-i18n';

export function ActivityScreen() {
  const { t } = useI18n();

  return (
    <ScreenTemplate testID="activity-screen" title={t.sections.activity}>
      <EmptyState message={t.activity.emptyMessage} title={t.activity.emptyTitle} />
    </ScreenTemplate>
  );
}
