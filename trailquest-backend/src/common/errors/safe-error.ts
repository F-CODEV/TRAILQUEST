/**
 * An error whose message is composed only of fixed text of this code base, so
 * the logger may write it. The message of any other error is never logged.
 */
export class SafeError extends Error {
  override name = 'SafeError';
}
