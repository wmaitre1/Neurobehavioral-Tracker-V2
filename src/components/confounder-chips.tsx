import { CONFOUNDER_BY_ID, EYE_STATE_BY_ID } from '@/domain/vocab'
import { cn } from '@/lib/utils'

interface ConfounderChipsProps {
  eyeState: string | null
  confounders: readonly string[]
  className?: string
  /** Compact chips for chart lanes and tables. */
  size?: 'sm' | 'default'
}

/** Eye state + confounders as small chips. Shown wherever results are shown. */
export function ConfounderChips({ eyeState, confounders, className, size = 'default' }: ConfounderChipsProps) {
  const chips = [
    ...(eyeState ? [{ id: eyeState, label: EYE_STATE_BY_ID[eyeState]?.label ?? eyeState, eye: true }] : []),
    ...confounders.map((id) => ({ id, label: CONFOUNDER_BY_ID[id]?.short ?? id, eye: false })),
  ]
  if (chips.length === 0) {
    return <span className={cn('text-xs text-muted-foreground', className)}>No confounders recorded</span>
  }
  return (
    <ul className={cn('flex flex-wrap gap-1', className)} aria-label="Eye state and confounders">
      {chips.map((chip) => (
        <li
          key={chip.id}
          className={cn(
            'rounded-md border px-1.5 leading-5',
            size === 'sm' ? 'text-[0.7rem]' : 'text-xs',
            chip.eye ? 'border-primary/40 bg-primary/10' : 'border-warning/40 bg-warning-bg',
          )}
        >
          {chip.label}
        </li>
      ))}
    </ul>
  )
}
