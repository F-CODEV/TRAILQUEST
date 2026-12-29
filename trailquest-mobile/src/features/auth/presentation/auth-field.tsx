import {
  useController,
  type Control,
  type FieldValues,
  type Path,
} from 'react-hook-form';

import { FormField, type FormFieldProps } from '@/components/molecules/form-field';
import { useI18n } from '@/i18n/use-i18n';

import { fieldErrorSchema } from '../domain/credentials';

type InputProps = Omit<FormFieldProps, 'error' | 'onBlur' | 'onChangeText' | 'value'>;

/** What each kind of field asks of the keyboard and of the password manager. */
export const inputKinds = {
  email: {
    autoCapitalize: 'none',
    autoComplete: 'email',
    autoCorrect: false,
    keyboardType: 'email-address',
    textContentType: 'emailAddress',
  },
  currentPassword: {
    autoCapitalize: 'none',
    autoComplete: 'current-password',
    autoCorrect: false,
    secureTextEntry: true,
    textContentType: 'password',
  },
  newPassword: {
    autoCapitalize: 'none',
    autoComplete: 'new-password',
    autoCorrect: false,
    secureTextEntry: true,
    textContentType: 'newPassword',
  },
} as const satisfies Record<string, Partial<InputProps>>;

export interface AuthFieldProps<Values extends FieldValues> extends InputProps {
  readonly control: Control<Values>;
  readonly name: Path<Values>;
}

/** A field of a form, with the error that its Zod schema gives it. */
export function AuthField<Values extends FieldValues>({
  control,
  name,
  ...props
}: AuthFieldProps<Values>) {
  const { t } = useI18n();
  const { field, fieldState } = useController({ control, name });
  const error = fieldErrorSchema.safeParse(fieldState.error?.message).data;
  const value: unknown = field.value;

  return (
    <FormField
      {...props}
      error={error === undefined ? undefined : t.auth.fieldErrors[error]}
      onBlur={field.onBlur}
      onChangeText={field.onChange}
      value={typeof value === 'string' ? value : ''}
    />
  );
}
