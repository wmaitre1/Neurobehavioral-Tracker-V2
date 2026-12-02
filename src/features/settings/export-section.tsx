import { DownloadIcon, FileSpreadsheetIcon } from 'lucide-react'
import { toast } from 'sonner'
import { AsyncButton } from '@/components/async-button'
import { Section } from '@/components/section'
import { useRecordCounts } from '@/db/queries'
import { downloadCsvZip } from '@/lib/data-io/export-csv'
import { downloadJsonExport } from '@/lib/data-io/export-json'
import { formatDateTime, formatDaysAgo } from '@/lib/format'
import { usePrefs } from '@/lib/prefs'

export function ExportSection() {
  const { lastExportAt } = usePrefs()
  const counts = useRecordCounts()
  const empty = (counts?.total ?? 0) === 0

  const run = async (fn: () => Promise<string>) => {
    try {
      const filename = await fn()
      toast.success(`Downloaded ${filename}`)
    } catch (error) {
      toast.error(`Export failed: ${(error as Error).message}`)
    }
  }

  return (
    <Section
      title="Export"
      description={
        <>
          Last export: <strong>{formatDaysAgo(lastExportAt)}</strong>
          {lastExportAt && <> ({formatDateTime(lastExportAt)})</>}. Exports include the full change history.
        </>
      }
    >
      <div className="flex flex-wrap gap-2">
        <AsyncButton isDisabled={empty} onPress={() => run(() => downloadJsonExport())} pendingLabel="Exporting…">
          <DownloadIcon /> Export all (JSON)
        </AsyncButton>
        <AsyncButton variant="outline" isDisabled={empty} onPress={() => run(downloadCsvZip)} pendingLabel="Building zip…">
          <FileSpreadsheetIcon /> Export CSV + data dictionary (.zip)
        </AsyncButton>
      </div>
      {empty && <p className="mt-2 text-xs text-muted-foreground">Nothing to export yet.</p>}
    </Section>
  )
}
