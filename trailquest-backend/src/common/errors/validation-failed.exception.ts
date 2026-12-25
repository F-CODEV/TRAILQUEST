import { BadRequestException } from '@nestjs/common';

export interface FieldError {
  field: string;
  message: string;
}

/** The shape of a Standard Schema issue that matters here. */
interface Issue {
  readonly message: string;
  readonly path?:
    readonly (PropertyKey | { readonly key: PropertyKey })[] | undefined;
}

const MAX_ERRORS = 50;

export class ValidationFailedException extends BadRequestException {
  readonly errors: FieldError[];

  constructor(issues: readonly Issue[]) {
    super();
    this.errors = issues.slice(0, MAX_ERRORS).map((issue) => ({
      field: (issue.path ?? [])
        .map((part) => String(typeof part === 'object' ? part.key : part))
        .join('.'),
      message: issue.message,
    }));
  }
}
