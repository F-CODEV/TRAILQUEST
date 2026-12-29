import type { ReactNode } from 'react';

import { Notice } from '@/components/molecules/notice';
import { ScreenTemplate } from '@/components/templates/screen-template';
import { useI18n } from '@/i18n/use-i18n';

import type { AuthFailure } from '../application/auth';

export interface AuthFormTemplateProps {
  readonly children: ReactNode;
  readonly failure?: AuthFailure | undefined;
  readonly testID: string;
}

/** A screen under a header, with why the last attempt failed at the top. */
export function AuthFormTemplate({ children, failure, testID }: AuthFormTemplateProps) {
  const { t } = useI18n();

  return (
    <ScreenTemplate edges={['bottom', 'left', 'right']} testID={testID}>
      {failure !== undefined && (
        <Notice message={t.auth.failures[failure]} testID="auth-failure" tone="lost" />
      )}
      {children}
    </ScreenTemplate>
  );
}
