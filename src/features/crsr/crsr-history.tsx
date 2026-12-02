import { Trash2Icon } from 'lucide-react'
import { IconButton } from '@/components/icon-button'
import { restoreRecord, softDeleteRecord } from '@/db/repo'
import type { CrsrEntry } from '@/domain/schemas'
import { CRSR_SUBSCALES } from '@/domain/vocab'
import { formatDateTime } from '@/lib/format'
import { toastWithUndo } from '@/lib/undo-toast'

/** CRS-R entries, newest first. Blank cells mean "not done". */
export function CrsrHistory({ entries }: { entries: CrsrEntry[] }) {
  if (entries.length === 0) return <p className="text-sm text-muted-foreground">No CRS-R entries yet.</p>
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <caption className="sr-only">CRS-R entries, newest first</caption>
        <thead className="text-left text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="py-1.5 pr-3 font-medium">Administered</th>
            <th scope="col" className="py-1.5 pr-3 font-medium">By</th>
            {CRSR_SUBSCALES.map((s) => (
              <th key={s.key} scope="col" className="py-1.5 pr-3 font-medium">
                {s.label} <span className="font-normal">/{s.max}</span>
              </th>
            ))}
            <th scope="col" className="py-1.5 pr-3 font-medium">Total /23</th>
            <th scope="col" className="py-1.5 font-medium"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {entries.map((e) => (
            <tr key={e.id} className="border-t">
              <td className="py-1.5 pr-3">{formatDateTime(e.administeredAt)}</td>
              <td className="py-1.5 pr-3">{e.administeredBy}</td>
              {CRSR_SUBSCALES.map((s) => (
                <td key={s.key} className="py-1.5 pr-3 tabular-nums">
                  {e[s.key] ?? <span className="text-muted-foreground">—</span>}
                </td>
              ))}
              <td className="py-1.5 pr-3 font-semibold tabular-nums">
                {e.total ?? <span className="font-normal text-muted-foreground">Incomplete</span>}
              </td>
              <td className="py-1 text-right">
                <IconButton
                  className="text-destructive"
                  label={`Delete CRS-R entry from ${formatDateTime(e.administeredAt)}`}
                  tooltip="Delete entry (can be undone)"
                  onPress={async () => {
                    await softDeleteRecord('crsrEntries', e.id)
                    toastWithUndo('CRS-R entry deleted', () => restoreRecord('crsrEntries', e.id))
                  }}
                >
                  <Trash2Icon />
                </IconButton>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
