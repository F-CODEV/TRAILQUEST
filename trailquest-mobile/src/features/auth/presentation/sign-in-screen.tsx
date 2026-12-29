import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/atoms/button';
import { Spinner } from '@/components/atoms/spinner';
import { Notice } from '@/components/molecules/notice';
import { useI18n } from '@/i18n/use-i18n';

import { auth } from '../auth';
import { signInSchema, type SignInValues } from '../domain/credentials';
import { AuthField, inputKinds } from './auth-field';
import { AuthFormTemplate } from './auth-form-template';
import { useAuthAction } from './use-auth-action';
import { useEmailLink } from './use-email-link';

/** Also where the link that confirms a new account arrives. */
export function SignInScreen() {
  const { t } = useI18n();
  const { pending, failure, run } = useAuthAction();
  const link = useEmailLink();
  const { control, handleSubmit } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });
  // With a session, the root layout leaves this screen on its own.
  const submit = handleSubmit(({ email, password }) =>
    run(() => auth().signIn(email, password)),
  );
  const press = () => {
    void submit();
  };
  const confirming = link.code !== undefined && link.outcome === undefined;

  return (
    <AuthFormTemplate failure={failure} testID="sign-in-screen">
      {confirming && <Spinner label={t.auth.signIn.confirming} />}
      {(link.failed || link.outcome?.ok === false) && (
        <Notice message={t.auth.signIn.linkFailed} tone="weak" />
      )}
      <AuthField
        {...inputKinds.email}
        control={control}
        label={t.auth.fields.email}
        name="email"
        testID="sign-in-email"
      />
      <AuthField
        {...inputKinds.currentPassword}
        control={control}
        label={t.auth.fields.password}
        name="password"
        onSubmitEditing={press}
        testID="sign-in-password"
      />
      <Button
        label={t.auth.signIn.submit}
        loading={pending}
        onPress={press}
        testID="sign-in-submit"
      />
      <Button
        label={t.auth.signIn.forgotPassword}
        onPress={() => {
          router.push('/forgot-password');
        }}
        testID="sign-in-forgot-password"
        variant="secondary"
      />
      <Button
        label={t.auth.signIn.noAccount}
        onPress={() => {
          router.replace('/sign-up');
        }}
        testID="sign-in-sign-up"
        variant="secondary"
      />
    </AuthFormTemplate>
  );
}
