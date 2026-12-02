import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import type { PatientSummary } from '@/db/queries'
import type { Patient } from '@/domain/schemas'
import { INJURY_BY_ID, labelOf } from '@/domain/vocab'
import { formatDate } from '@/lib/format'

interface PatientTableProps {
  patients: Patient[]
  summaries: Map<string, PatientSummary> | undefined
}

export function PatientTable({ patients, summaries }: PatientTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full text-sm">
        <caption className="sr-only">Patients in this browser</caption>
        <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="px-3 py-2 font-medium">Patient</th>
            <th scope="col" className="px-3 py-2 font-medium">Injury</th>
            <th scope="col" className="px-3 py-2 font-medium">Onset</th>
            <th scope="col" className="px-3 py-2 font-medium">Sessions</th>
            <th scope="col" className="px-3 py-2 font-medium">Last session</th>
            <th scope="col" className="px-3 py-2 font-medium"><span className="sr-only">Status</span></th>
          </tr>
        </thead>
        <tbody>
          {patients.map((p) => {
            const s = summaries?.get(p.id)
            return (
              <tr key={p.id} className="relative border-t transition-colors hover:bg-muted/60">
                <th scope="row" className="px-3 py-2 text-left font-normal">
                  <Link to={`/patients/${p.id}`} className="font-mono font-medium text-primary underline-offset-2 hover:underline after:absolute after:inset-0 after:content-['']">
                    {p.code}
                  </Link>
                </th>
                <td className="px-3 py-2">{labelOf(INJURY_BY_ID, p.injury)}</td>
                <td className="px-3 py-2">{p.onsetDate ? formatDate(p.onsetDate) : '—'}</td>
                <td className="px-3 py-2">{s?.sessionCount ?? 0}</td>
                <td className="px-3 py-2">{s?.lastSessionAt ? formatDate(s.lastSessionAt) : '—'}</td>
                <td className="px-3 py-2">
                  {s?.openSessionId && (
                    <Link to={`/sessions/${s.openSessionId}`} className="relative z-10">
                      <Badge variant="secondary">Open session</Badge>
                    </Link>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
