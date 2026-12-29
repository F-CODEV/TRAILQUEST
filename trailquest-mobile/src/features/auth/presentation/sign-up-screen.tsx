import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/atoms/button';
import { Notice } from '@/components/molecules/notice';
import { useI18n } from '@/i18n/use-i18n';

import { auth } from '../auth';
import { signUpSchema, type SignUpValues } from '../domain/credentials';
import { AuthField, inputKinds } from './auth-field';
import { AuthFormTemplate } from './auth-form-template';
import { useAuthAction } from './use-auth-action';

export function SignUpScreen() {
  const { t } = useI18n();
  const { pending, failure, run } = useAuthAction();
  const [sent, setSent] = useState(false);
  const { control, handleSubmit } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: '', password: '', confirmation: '' },
  });
  const submit = handleSubmit(({ email, password }) =>
    run(
      () => auth().signUp(email, password),
      () => {
        setSent(true);
      },
    ),
  );
  const press = () => {
    void submit();
  };

  if (sent) {
    return (
      <AuthFormTemplate testID="sign-up-screen">
        <Notice
          message={t.auth.signUp.sentMessage}
          testID="sign-up-sent"
          title={t.auth.signUp.sentTitle}
          tone="info"
        />
        <Button
          label={t.auth.signUp.toSignIn}
          onPress={() => {
            router.replace('/sign-in');
          }}
          testID="sign-up-to-sign-in"
        />
      </AuthFormTemplate>
    );
  }

  return (
    <AuthFormTemplate failure={failure} testID="sign-up-screen">
      <AuthField
        {...inputKinds.email}
        control={control}
        label={t.auth.fields.email}
        name="email"
        testID="sign-up-email"
      />
      <AuthField
        {...inputKinds.newPassword}
        control={control}
        label={t.auth.fields.password}
        name="password"
        testID="sign-up-password"
      />
      <AuthField
        {...inputKinds.newPassword}
        control={control}
        label={t.auth.fields.confirmation}
        name="confirmation"
        onSubmitEditing={press}
        testID="sign-up-confirmation"
      />
      <Button
        label={t.auth.signUp.submit}
        loading={pending}
        onPress={press}
        testID="sign-up-submit"
      />
    </AuthFormTemplate>
  );
}
