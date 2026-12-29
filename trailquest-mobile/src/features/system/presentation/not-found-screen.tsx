import { router } from 'expo-router';

import { EmptyState } from '@/components/molecules/empty-state';
import { ScreenTemplate } from '@/components/templates/screen-template';
import { useI18n } from '@/i18n/use-i18n';

/** For a route that does not exist and for a link with a value that is not valid. */
export function NotFoundScreen() {
  const { t } = useI18n();

  return (
    <ScreenTemplate
      centered
      edges={['top', 'bottom', 'left', 'right']}
      testID="not-found-screen"
    >
      <EmptyState
        action={{
          label: t.notFound.action,
          onPress: () => {
            // Clears what is above the section, or this screen would stay in history.
            if (router.canDismiss()) router.dismissAll();
            router.replace('/');
          },
        }}
        icon="warning"
        message={t.notFound.message}
        title={t.notFound.title}
      />
    </ScreenTemplate>
  );
}
