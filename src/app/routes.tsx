import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { CommandsPanel } from '@/features/commands/commands-panel'
import { CrsrPage } from '@/features/crsr/crsr-page'
import { PatientLayout } from '@/features/patients/patient-layout'
import { PatientSessionsPage } from '@/features/patients/patient-sessions-page'
import { PatientsPage } from '@/features/patients/patients-page'
import { NewSessionPage } from '@/features/sessions/new-session-page'
import { SessionLayout } from '@/features/sessions/session-layout'
import { SettingsPage } from '@/features/settings/settings-page'
import { StimulusComposer } from '@/features/stimuli/stimulus-composer'
import { SessionSummary } from '@/features/summary/session-summary'
import { VitalsPanel } from '@/features/vitals/vitals-panel'
import { PageSkeleton } from '@/components/skeleton'
import { AppLayout } from './layout/app-layout'
import { NotFound } from './not-found'

/** Charts are the heaviest dependency; load them only when Trends is opened (still precached offline). */
const TrendsPage = lazy(() => import('@/features/trends/trends-page').then((m) => ({ default: m.TrendsPage })))

const loading = <PageSkeleton tabs={false} rows={8} />

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<PatientsPage />} />
        <Route path="patients/:patientId/sessions/new" element={<NewSessionPage />} />
        <Route path="patients/:patientId" element={<PatientLayout />}>
          <Route index element={<PatientSessionsPage />} />
          <Route
            path="trends"
            element={
              <Suspense fallback={loading}>
                <TrendsPage />
              </Suspense>
            }
          />
          <Route path="crsr" element={<CrsrPage />} />
        </Route>
        <Route path="sessions/:sessionId" element={<SessionLayout />}>
          <Route index element={<Navigate to="stimuli" replace />} />
          <Route path="stimuli" element={<StimulusComposer />} />
          <Route path="commands" element={<CommandsPanel />} />
          <Route path="vitals" element={<VitalsPanel />} />
          <Route path="summary" element={<SessionSummary />} />
        </Route>
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
