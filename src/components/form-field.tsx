import { cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface FormFieldProps {
  id: string
  label: ReactNode
  hint?: ReactNode
  error?: string
  className?: string
  /** A single input-like element; it receives id, aria-describedby and aria-invalid. */
  children: ReactElement<Record<string, unknown>>
}

/** Visible label + input + hint + inline error, wired together for screen readers. */
export function FormField({ id, label, hint, error, className, children }: FormFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
      {isValidElement(children)
        ? cloneElement(children, { id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })
        : children}
    </div>
  )
}

/** Picks the first issue message for a field path. */
export function issueFor(issues: { path: string; message: string }[], path: string): string | undefined {
  return issues.find((i) => i.path === path)?.message
}
