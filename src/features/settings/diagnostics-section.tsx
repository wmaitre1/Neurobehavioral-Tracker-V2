import { useState } from 'react'
import { AsyncButton } from '@/components/async-button'
import { Section } from '@/components/section'
import { plural } from '@/lib/format'
import { mistapStats, runIntegrityCheck, type IntegrityResult, type MistapStats } from './diagnostics'

export function DiagnosticsSection() {
  const [integrity, setIntegrity] = useState<IntegrityResult | null>(null)
  const [mistaps, setMistaps] = useState<MistapStats | null>(null)

  return (
    <Section title="Diagnostics" description="Checks for testers. Results stay on this computer.">
      <div className="flex flex-wrap gap-2">
        <AsyncButton variant="outline" pendingLabel="Checking…" onPress={async () => setIntegrity(await runIntegrityCheck())}>
          Run integrity check
        </AsyncButton>
        <AsyncButton variant="outline" onPress={async () => setMistaps(await mistapStats())}>
          Show mis-click rate
        </AsyncButton>
      </div>
      <div aria-live="polite" className="mt-2 space-y-1 text-sm">
        {integrity && (
          <p>
            Checked {plural(integrity.checked, 'record')}:{' '}
            {integrity.invalid.length === 0 ? (
              <strong className="text-success">all valid.</strong>
            ) : (
              <strong className="text-destructive">{plural(integrity.invalid.length, 'invalid record')}.</strong>
            )}
          </p>
        )}
        {integrity?.invalid.slice(0, 10).map((row) => (
          <p key={row.id} className="text-xs text-destructive">
            {row.table} {row.id.slice(0, 8)}: {row.message}
          </p>
        ))}
        {mistaps && (
          <p>
            {plural(mistaps.quicklyChanged, 'trial')} of {mistaps.created} were edited, deleted or undone within 60
            seconds
            {mistaps.created > 0 && ` (${Math.round((mistaps.quicklyChanged / mistaps.created) * 100)}%)`}.
          </p>
        )}
      </div>
    </Section>
  )
}
