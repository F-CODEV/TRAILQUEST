export type DomainErrorKind =
  'not_found' | 'conflict' | 'forbidden' | 'rule_violation';

/**
 * A business rule that was broken. Plain TypeScript, so the domain layer can
 * throw it; only the problem filter knows which HTTP status each kind is.
 *
 * `code` is part of the API contract: the app chooses its text by it.
 */
export class DomainError extends Error {
  override name = 'DomainError';

  constructor(
    readonly kind: DomainErrorKind,
    readonly code: string,
  ) {
    super(code);
  }
}
