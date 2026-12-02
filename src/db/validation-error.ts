import type { ZodError } from 'zod'

export interface FieldIssue {
  /** Dot path of the field, e.g. "vitals.dbp". Empty for record-level issues. */
  path: string
  message: string
}

/** Thrown by the repository when a record fails its schema. Forms render `issues`. */
export class ValidationError extends Error {
  readonly issues: FieldIssue[]

  constructor(issues: FieldIssue[]) {
    super(issues.map((i) => (i.path ? `${i.path}: ${i.message}` : i.message)).join('; '))
    this.name = 'ValidationError'
    this.issues = issues
  }

  static fromZod(error: ZodError): ValidationError {
    return new ValidationError(error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message })))
  }
}
