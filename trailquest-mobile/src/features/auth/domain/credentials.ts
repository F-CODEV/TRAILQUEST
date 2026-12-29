import { z } from 'zod';

/** What can be wrong with a field. The screens translate each one. */
export const fieldErrorSchema = z.enum([
  'email-required',
  'email-invalid',
  'password-required',
  'password-too-short',
  'password-too-long',
  'passwords-differ',
]);

export type FieldError = z.infer<typeof fieldErrorSchema>;

/**
 * The limits of Supabase Auth: the minimum is set in its configuration, and the
 * maximum is the most that the password hash (bcrypt) reads.
 */
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_BYTES = 72;

const fail = (error: FieldError) => ({ error });

const email = z
  .string()
  .trim()
  .min(1, fail('email-required'))
  .pipe(z.email(fail('email-invalid')));

const newPassword = z
  .string()
  .min(1, { ...fail('password-required'), abort: true })
  .min(MIN_PASSWORD_LENGTH, fail('password-too-short'))
  .refine(
    (value) => new TextEncoder().encode(value).length <= MAX_PASSWORD_BYTES,
    fail('password-too-long'),
  );

const passwords = z.object({ password: z.string(), confirmation: z.string() });

type Passwords = z.infer<typeof passwords>;

/** Compared as soon as both are there, even while another field is wrong. */
const confirmed = <Schema extends z.ZodType<Passwords, Passwords>>(schema: Schema) =>
  schema.refine(({ password, confirmation }) => password === confirmation, {
    ...fail('passwords-differ'),
    path: ['confirmation'],
    when: ({ value }) => passwords.safeParse(value).success,
  });

export const signInSchema = z.object({
  email,
  // Any password that exists may be tried: the rules are for new ones.
  password: z.string().min(1, fail('password-required')),
});

export const signUpSchema = confirmed(
  z.object({ email, password: newPassword, confirmation: z.string() }),
);

export const recoverySchema = z.object({ email });

export const newPasswordSchema = confirmed(
  z.object({ password: newPassword, confirmation: z.string() }),
);

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;
export type RecoveryValues = z.infer<typeof recoverySchema>;
export type NewPasswordValues = z.infer<typeof newPasswordSchema>;
