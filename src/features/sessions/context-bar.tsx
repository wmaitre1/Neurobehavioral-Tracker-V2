import { useState } from 'react'
import { Link } from 'react-router'
import { PencilIcon, SquareIcon, RotateCcwIcon } from 'lucide-react'
import { toast } from 'sonner'
import { ConfounderChips } from '@/components/confounder-chips'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { updateRecord } from '@/db/repo'
import type { Patient, Session } from '@/domain/schemas'
import { POSITION_BY_ID, labelOf } from '@/domain/vocab'
import { formatDateTime } from '@/lib/format'
import { EditSetupSheet } from './edit-setup-sheet'
import { EndSessionDialog } from './end-session-dialog'

interface ContextBarProps {
  session: Session
  patient: Patient
}

/** Always-visible session context: patient, time, position, confounders, and session actions. */
export function ContextBar({ session, patient }: ContextBarProps) {
  const [editOpen, setEditOpen] = useState(false)
  const [endOpen, setEndOpen] = useState(false)
  const isOpen = session.status === 'open'

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border bg-card px-5 py-2.5 shadow-card">
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Link to={`/patients/${patient.id}`} className="font-mono font-semibold text-primary hover:underline">
            {patient.code}
          </Link>
          <span aria-hidden="true">·</span>
          <span>Session {formatDateTime(session.start)}</span>
          <span aria-hidden="true">·</span>
          <span>
            {session.discipline}
            {session.clinician && ` ${session.clinician}`}
          </span>
          <span aria-hidden="true">·</span>
          <span>{labelOf(POSITION_BY_ID, session.position)}</span>
          <Badge variant={isOpen ? 'default' : 'secondary'}>{isOpen ? 'Open' : 'Closed'}</Badge>
        </div>
        <ConfounderChips eyeState={session.eyeState} confounders={session.confounders} />
      </div>
      <div className="no-print ml-auto flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onPress={() => setEditOpen(true)}>
          <PencilIcon /> Edit setup
        </Button>
        {isOpen ? (
          <Button size="sm" onPress={() => setEndOpen(true)}>
            <SquareIcon /> End session…
          </Button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            onPress={async () => {
              await updateRecord('sessions', session.id, { status: 'open', end: null })
              toast.success('Session reopened')
            }}
          >
            <RotateCcwIcon /> Reopen
          </Button>
        )}
      </div>
      <EditSetupSheet session={session} isOpen={editOpen} onOpenChange={setEditOpen} />
      <EndSessionDialog session={session} patient={patient} isOpen={endOpen} onOpenChange={setEndOpen} />
    </div>
  )
}
