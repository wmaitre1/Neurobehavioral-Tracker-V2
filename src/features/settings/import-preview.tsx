import { Button } from '@/components/ui/button'
import type { ImportPreview } from '@/lib/data-io/import-json'
import { plural } from '@/lib/format'

interface ImportPreviewCardProps {
  preview: ImportPreview
  /** Extra notes, e.g. skipped V1 records. */
  notes?: string[]
  onConfirm: () => void
  onCancel: () => void
  busy?: boolean
}

/** Shows exactly what an import will change before anything is written. */
export function ImportPreviewCard({ preview, notes = [], onConfirm, onCancel, busy }: ImportPreviewCardProps) {
  const c = preview.counts
  const trials = c.stimulusTrials + c.commandTrials
  return (
    <div className="mt-3 rounded-lg border bg-muted/40 p-3 text-sm" role="region" aria-label="Import preview">
      <p className="font-medium">
        {plural(c.patients, 'patient')}, {plural(c.sessions, 'session')}, {plural(trials, 'trial')},{' '}
        {plural(c.physObservations, 'vitals reading')}, {plural(c.crsrEntries, 'CRS-R entry', 'CRS-R entries')}.
      </p>
      <p className="text-muted-foreground">
        {plural(preview.added, 'record')} will be added.
        {preview.existing > 0 && ` ${plural(preview.existing, 'record')} already exist here and will be updated.`}
      </p>
      {notes.length > 0 && (
        <details className="mt-2">
          <summary className="cursor-pointer text-warning">{plural(notes.length, 'note')} about this import</summary>
          <ul className="mt-1 max-h-40 list-disc overflow-y-auto pl-5 text-xs">
            {notes.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ul>
        </details>
      )}
      <div className="mt-3 flex gap-2">
        <Button onPress={onConfirm} isDisabled={busy}>
          Import
        </Button>
        <Button variant="outline" onPress={onCancel} isDisabled={busy}>
          Cancel
        </Button>
      </div>
    </div>
  )
}
