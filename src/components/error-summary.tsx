import { useEffect, useRef } from 'react'
import type { FieldIssue } from '@/db/validation-error'

interface ErrorSummaryProps {
  issues: FieldIssue[]
  /** Maps an issue path (e.g. "vitals.dbp") to the id of the input to focus. */
  fieldIds?: Record<string, string>
  /** Maps an issue path to a readable field name. */
  fieldLabels?: Record<string, string>
}

/**
 * Error summary pattern (NHS / GOV.UK): appears at the top of a form, takes focus,
 * and links each problem to its field.
 */
export function ErrorSummary({ issues, fieldIds = {}, fieldLabels = {} }: ErrorSummaryProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (issues.length > 0) ref.current?.focus()
  }, [issues])

  if (issues.length === 0) return null

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="alert"
      aria-labelledby="error-summary-title"
      className="rounded-lg border-2 border-destructive bg-destructive/5 p-3 text-sm"
    >
      <h2 id="error-summary-title" className="font-semibold text-destructive">
        There is a problem
      </h2>
      <ul className="mt-1 list-disc pl-5">
        {issues.map((issue, i) => {
          const target = fieldIds[issue.path]
          const label = fieldLabels[issue.path]
          const text = label ? `${label}: ${issue.message}` : issue.message
          return (
            <li key={`${issue.path}-${i}`}>
              {target ? (
                <a
                  href={`#${target}`}
                  className="text-destructive underline underline-offset-2"
                  onClick={(event) => {
                    event.preventDefault()
                    document.getElementById(target)?.focus()
                  }}
                >
                  {text}
                </a>
              ) : (
                text
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
