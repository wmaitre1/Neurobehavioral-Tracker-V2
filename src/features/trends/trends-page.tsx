import { useMemo } from 'react'
import { EmptyState } from '@/components/empty-state'
import { NonDiagnosticNote } from '@/components/non-diagnostic-note'
import { PageSkeleton } from '@/components/skeleton'
import { usePatientTrendData } from '@/db/queries'
import { crsrTimeline, patientTimeline } from '@/domain/metrics'
import { usePatientContext } from '@/features/patients/patient-context'
import { CommandChart } from './command-chart'
import { CrsrCharts } from './crsr-charts'
import { ResponseRateChart } from './response-rate-chart'
import { SessionTimeline } from './session-timeline'
import { buildCrsrRows, buildSessionRows } from './trend-data'

/** Session-over-session view for one patient. Descriptive only. */
export function TrendsPage() {
  const { patient } = usePatientContext()
  const data = usePatientTrendData(patient.id)

  const rows = useMemo(
    () => (data ? buildSessionRows(patientTimeline(data.sessions, data.stimulusTrials, data.commandTrials)) : []),
    [data],
  )
  const crsrRows = useMemo(() => (data ? buildCrsrRows(crsrTimeline(data.crsrEntries)) : []), [data])

  if (!data) return <PageSkeleton tabs={false} rows={8} />
  if (rows.length === 0 && crsrRows.length === 0) {
    return <EmptyState title="Nothing to chart yet">Trends appear once this patient has sessions with logged trials.</EmptyState>
  }

  return (
    <div className="flex flex-col gap-4">
      <NonDiagnosticNote className="rounded-md bg-muted/60 px-3 py-2 text-sm" />
      {rows.length > 0 && (
        <>
          <SessionTimeline rows={rows} />
          <div className="grid gap-3 xl:grid-cols-2">
            <ResponseRateChart rows={rows} />
            <CommandChart rows={rows} />
          </div>
        </>
      )}
      <section className="flex flex-col gap-2" aria-labelledby="crsr-trends-title">
        <h2 id="crsr-trends-title" className="text-base font-semibold">
          CRS-R subscales
        </h2>
        <CrsrCharts rows={crsrRows} />
      </section>
    </div>
  )
}
