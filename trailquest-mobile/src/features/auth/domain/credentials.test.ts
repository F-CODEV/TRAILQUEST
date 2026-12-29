import {
  fieldErrorSchema,
  newPasswordSchema,
  recoverySchema,
  signInSchema,
  signUpSchema,
} from './credentials';

/** The errors of each field, as `field: code`. */
const errors = (
  result: ReturnType<
    | typeof signInSchema.safeParse
    | typeof signUpSchema.safeParse
    | typeof recoverySchema.safeParse
    | typeof newPasswordSchema.safeParse
  >,
) =>
  result.success
    ? []
    : result.error.issues.map(
        ({ path, message }) => `${path.join('.')}: ${fieldErrorSchema.parse(message)}`,
      );

const password = 'correct horse';

describe('signInSchema', () => {
  it('accepts an email, without the spaces around it, and any password', () => {
    expect(signInSchema.parse({ email: ' ana@example.com ', password: 'x' })).toEqual({
      email: 'ana@example.com',
      password: 'x',
    });
  });

  it('asks for both fields', () => {
    expect(errors(signInSchema.safeParse({ email: '  ', password: '' }))).toEqual([
      'email: email-required',
      'password: password-required',
    ]);
  });

  it.each(['ana', 'ana@', '@example.com', 'ana@example'])('rejects %s', (email) => {
    expect(errors(signInSchema.safeParse({ email, password }))).toEqual([
      'email: email-invalid',
    ]);
  });
});

describe('signUpSchema', () => {
  const account = (value: string, confirmation = value) =>
    signUpSchema.safeParse({
      email: 'ana@example.com',
      password: value,
      confirmation,
    });

  it('takes passwords of 8 characters or more, up to 72 bytes', () => {
    expect(account('a'.repeat(8)).success).toBe(true);
    expect(account('a'.repeat(72)).success).toBe(true);
    expect(errors(account('a'.repeat(7)))).toEqual(['password: password-too-short']);
    expect(errors(account('a'.repeat(73)))).toEqual(['password: password-too-long']);
    // Nineteen characters of four bytes each: the server counts bytes.
    expect(errors(account('🏃'.repeat(19)))).toEqual(['password: password-too-long']);
  });

  it('asks to write the same password twice', () => {
    expect(errors(account(password, 'correct house'))).toEqual([
      'confirmation: passwords-differ',
    ]);
  });

  it('says that the passwords differ even while another field is wrong', () => {
    const result = signUpSchema.safeParse({
      email: 'ana',
      password,
      confirmation: 'other password',
    });

    expect(errors(result)).toEqual([
      'email: email-invalid',
      'confirmation: passwords-differ',
    ]);
  });
});

describe('recoverySchema and newPasswordSchema', () => {
  it('ask for what their form shows', () => {
    expect(errors(recoverySchema.safeParse({ email: '' }))).toEqual([
      'email: email-required',
    ]);
    expect(
      errors(newPasswordSchema.safeParse({ password: '', confirmation: '' })),
    ).toEqual(['password: password-required']);
    expect(
      newPasswordSchema.safeParse({ password, confirmation: password }).success,
    ).toBe(true);
  });
});
