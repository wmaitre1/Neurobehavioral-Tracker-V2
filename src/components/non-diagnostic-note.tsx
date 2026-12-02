import { InfoIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

/** The descriptive, non-diagnostic statement shown wherever results appear. */
export function NonDiagnosticNote({ className }: { className?: string }) {
  return (
    <p className={cn('flex items-start gap-1.5 text-xs text-muted-foreground', className)}>
      <InfoIcon className="mt-px size-3.5 shrink-0" aria-hidden="true" />
      <span>Observed responses. Not a diagnostic assessment or a CRS-R substitute.</span>
    </p>
  )
}
