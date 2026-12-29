import { isAuthRetryableFetchError, type AuthError } from '@supabase/auth-js';

import type { AuthFailure, Outcome } from '../application/auth';

export const succeeded: Outcome = { ok: true };
export const failed = (failure: AuthFailure): Outcome => ({ ok: false, failure });

/** The codes of Supabase Auth that a screen can explain. */
const FAILURES: ReadonlyMap<string, AuthFailure> = new Map([
  ['invalid_credentials', 'invalid-credentials'],
  ['email_not_confirmed', 'email-not-confirmed'],
  ['weak_password', 'weak-password'],
  ['same_password', 'same-password'],
  ['over_request_rate_limit', 'too-many-attempts'],
  ['signup_disabled', 'unavailable'],
  ['email_provider_disabled', 'unavailable'],
]);

export function failureOf(error: AuthError): AuthFailure {
  if (isAuthRetryableFetchError(error)) {
    return error.status === 0 ? 'offline' : 'unavailable';
  }
  return FAILURES.get(error.code ?? '') ?? 'unexpected';
}

/**
 * Sending an email only goes wrong with a 500 for an address that gets one, so
 * reporting it would tell which addresses those are.
 */
const failedToSend = (error: AuthError) =>
  isAuthRetryableFetchError(error) && error.status === 500;

/** Answers that only an email with an account can get. */
const ABOUT_THE_ACCOUNT: ReadonlySet<string> = new Set([
  'user_already_exists',
  'email_exists',
  'email_not_confirmed',
  'user_banned',
  'over_email_send_rate_limit',
  'email_address_not_authorized',
]);

export function signUpOutcome(error: AuthError | null): Outcome {
  if (error === null || failedToSend(error)) return succeeded;
  if (ABOUT_THE_ACCOUNT.has(error.code ?? '')) return succeeded;
  return failed(failureOf(error));
}

/**
 * Asking for a new password succeeds for any email without an account, so only
 * what happens before the server looks for it can be reported.
 */
export function recoveryOutcome(error: AuthError | null): Outcome {
  if (error === null || failedToSend(error)) return succeeded;
  const failure = failureOf(error);
  return failure === 'offline' ||
    failure === 'unavailable' ||
    failure === 'too-many-attempts'
    ? failed(failure)
    : succeeded;
}
