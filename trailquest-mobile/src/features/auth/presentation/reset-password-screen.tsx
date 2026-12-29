import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/atoms/button';
import { Spinner } from '@/components/atoms/spinner';
import { Notice } from '@/components/molecules/notice';
import { useI18n } from '@/i18n/use-i18n';

import { auth } from '../auth';
import { newPasswordSchema, type NewPasswordValues } from '../domain/credentials';
import { AuthField, inputKinds } from './auth-field';
import { AuthFormTemplate } from './auth-form-template';
import { useAuthAction } from './use-auth-action';
import { useEmailLink } from './use-email-link';
import { useSession } from './use-session';

/** Where the link of a password recovery arrives. */
export function ResetPasswordScreen() {
  const { t } = useI18n();
  const link = useEmailLink();
  const { signedIn } = useSession();
  const { pending, failure, run } = useAuthAction();
  const [done, setDone] = useState(false);
  const { control, handleSubmit } = useForm<NewPasswordValues>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { password: '', confirmation: '' },
  });
  const submit = handleSubmit(({ password }) =>
    run(
      () => auth().changePassword(password),
      () => {
        setDone(true);
      },
    ),
  );
  const press = () => {
    void submit();
  };
  const goHome = () => {
    router.replace('/');
  };

  if (done) {
    return (
      <AuthFormTemplate testID="reset-password-screen">
        <Notice
          message={t.auth.resetPassword.doneMessage}
          testID="reset-password-done"
          title={t.auth.resetPassword.doneTitle}
          tone="good"
        />
        <Button
          label={t.auth.resetPassword.continue}
          onPress={goHome}
          testID="reset-password-continue"
        />
      </AuthFormTemplate>
    );
  }

  if (link.code !== undefined && link.outcome === undefined) {
    return (
      <AuthFormTemplate testID="reset-password-screen">
        <Spinner label={t.auth.resetPassword.checking} />
      </AuthFormTemplate>
    );
  }

  if (link.outcome?.ok !== true || failure === 'invalid-link') {
    const offline = link.outcome?.ok === false && link.outcome.failure === 'offline';

    return (
      <AuthFormTemplate testID="reset-password-screen">
        <Notice
          message={
            offline ? t.auth.resetPassword.offline : t.auth.failures['invalid-link']
          }
          testID="reset-password-invalid"
          tone="weak"
        />
        {signedIn ? (
          <Button
            label={t.auth.resetPassword.goHome}
            onPress={goHome}
            testID="reset-password-home"
          />
        ) : (
          <Button
            label={t.auth.resetPassword.requestAnother}
            onPress={() => {
              router.replace('/forgot-password');
            }}
            testID="reset-password-request-another"
          />
        )}
      </AuthFormTemplate>
    );
  }

  return (
    <AuthFormTemplate failure={failure} testID="reset-password-screen">
      <AuthField
        {...inputKinds.newPassword}
        control={control}
        label={t.auth.fields.newPassword}
        name="password"
        testID="reset-password-password"
      />
      <AuthField
        {...inputKinds.newPassword}
        control={control}
        label={t.auth.fields.confirmation}
        name="confirmation"
        onSubmitEditing={press}
        testID="reset-password-confirmation"
      />
      <Button
        label={t.auth.resetPassword.submit}
        loading={pending}
        onPress={press}
        testID="reset-password-submit"
      />
    </AuthFormTemplate>
  );
}
