import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/atoms/button';
import { Text } from '@/components/atoms/text';
import { Notice } from '@/components/molecules/notice';
import { useI18n } from '@/i18n/use-i18n';

import { auth } from '../auth';
import { recoverySchema, type RecoveryValues } from '../domain/credentials';
import { AuthField, inputKinds } from './auth-field';
import { AuthFormTemplate } from './auth-form-template';
import { useAuthAction } from './use-auth-action';

export function ForgotPasswordScreen() {
  const { t } = useI18n();
  const { pending, failure, run } = useAuthAction();
  const [sent, setSent] = useState(false);
  const { control, handleSubmit } = useForm<RecoveryValues>({
    resolver: zodResolver(recoverySchema),
    defaultValues: { email: '' },
  });
  const submit = handleSubmit(({ email }) =>
    run(
      () => auth().requestPasswordReset(email),
      () => {
        setSent(true);
      },
    ),
  );
  const press = () => {
    void submit();
  };

  return (
    <AuthFormTemplate failure={failure} testID="forgot-password-screen">
      {sent ? (
        <Notice
          message={t.auth.forgotPassword.sentMessage}
          testID="forgot-password-sent"
          title={t.auth.forgotPassword.sentTitle}
          tone="info"
        />
      ) : (
        <>
          <Text tone="muted">{t.auth.forgotPassword.hint}</Text>
          <AuthField
            {...inputKinds.email}
            control={control}
            label={t.auth.fields.email}
            name="email"
            onSubmitEditing={press}
            testID="forgot-password-email"
          />
          <Button
            label={t.auth.forgotPassword.submit}
            loading={pending}
            onPress={press}
            testID="forgot-password-submit"
          />
        </>
      )}
    </AuthFormTemplate>
  );
}
