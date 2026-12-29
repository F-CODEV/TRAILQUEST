import type { ErrorBoundaryProps } from 'expo-router';

import { EmptyState } from '@/components/molecules/empty-state';
import { ScreenTemplate } from '@/components/templates/screen-template';
import { useI18n } from '@/i18n/use-i18n';
import { ThemeProvider } from '@/theme/theme-provider';

function ErrorContent({ onRetry }: { readonly onRetry: () => void }) {
  const { t } = useI18n();

  return (
    <ScreenTemplate
      centered
      edges={['top', 'bottom', 'left', 'right']}
      testID="error-screen"
    >
      <EmptyState
        action={{ label: t.unexpectedError.retry, onPress: onRetry }}
        icon="error"
        message={t.unexpectedError.message}
        title={t.unexpectedError.title}
      />
    </ScreenTemplate>
  );
}

/**
 * Takes the place of the root layout when something below it throws, so it brings
 * its own theme. It never shows the error, which may hold personal data.
 */
export function ErrorScreen({ retry }: ErrorBoundaryProps) {
  return (
    <ThemeProvider>
      <ErrorContent
        onRetry={() => {
          void retry();
        }}
      />
    </ThemeProvider>
  );
}
