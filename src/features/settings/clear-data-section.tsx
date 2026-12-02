import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Trash2Icon } from 'lucide-react'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { Section } from '@/components/section'
import { Button } from '@/components/ui/button'
import { useRecordCounts } from '@/db/queries'
import { clearAllLocalData } from '@/lib/data-io/clear'
import { downloadJsonExport } from '@/lib/data-io/export-json'
import { plural } from '@/lib/format'

export function ClearDataSection() {
  const counts = useRecordCounts()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const empty = (counts?.total ?? 0) === 0

  return (
    <Section
      title="Clear my local data"
      description="Permanently removes everything V2 has stored in this browser. Other sites and the V1 prototype are not affected."
    >
      <Button variant="destructive" isDisabled={empty} onPress={() => setOpen(true)}>
        <Trash2Icon /> Clear my local data…
      </Button>
      {empty && <p className="mt-2 text-xs text-muted-foreground">There is no V2 data in this browser.</p>}

      {counts && (
        <ConfirmDialog
          isOpen={open}
          onOpenChange={setOpen}
          title="Delete all data from this browser?"
          destructive
          confirmLabel="Delete everything"
          secondary={{
            label: 'Export first',
            onPress: async () => {
              const filename = await downloadJsonExport()
              toast.success(`Downloaded ${filename}`)
            },
          }}
          onConfirm={async () => {
            await clearAllLocalData()
            toast.success('All V2 data removed from this browser')
            navigate('/')
          }}
        >
          This deletes {plural(counts.patients, 'patient')}, {plural(counts.sessions, 'session')} and{' '}
          {plural(counts.total, 'record')} in total, plus your preferences. It can't be undone.
        </ConfirmDialog>
      )}
    </Section>
  )
}
