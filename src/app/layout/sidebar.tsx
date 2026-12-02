import { NavLink, useMatch } from 'react-router'
import { ActivityIcon, KeyboardIcon, SettingsIcon, UsersIcon } from 'lucide-react'
import { usePatients } from '@/db/queries'
import { INJURY_BY_ID, labelOf } from '@/domain/vocab'
import { cn } from '@/lib/utils'
import { LastExportIndicator } from './last-export-indicator'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-sidebar-accent',
    isActive ? 'bg-sidebar-accent font-medium text-foreground' : 'text-muted-foreground hover:text-foreground',
  )

interface SidebarProps {
  onShowShortcuts: () => void
  /** Called after a navigation link is followed (closes the mobile sheet). */
  onNavigate?: () => void
}

export function Sidebar({ onShowShortcuts, onNavigate }: SidebarProps) {
  const patients = usePatients()
  const patientMatch = useMatch('/patients/:patientId/*')
  const activePatientId = patientMatch?.params.patientId

  return (
    <nav aria-label="Main" className="flex h-full flex-col gap-4 p-3">
      <div className="flex items-center gap-2 px-2 pt-1">
        <ActivityIcon className="size-5 text-primary" aria-hidden="true" />
        <div className="leading-tight">
          <div className="text-sm font-semibold">Neurobehavioral Tracker</div>
          <div className="text-xs text-muted-foreground">V2 · test build</div>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-1">
        <NavLink to="/" end className={linkClass} onClick={onNavigate}>
          <UsersIcon className="size-4" aria-hidden="true" /> Patients
        </NavLink>
        <ul className="ml-3 flex min-h-0 flex-col gap-0.5 overflow-y-auto border-l pl-2" aria-label="Patient list">
          {patients?.map((p) => (
            <li key={p.id}>
              <NavLink to={`/patients/${p.id}`} className={linkClass} onClick={onNavigate}>
                <span className="font-mono text-xs">{p.code}</span>
                <span className="truncate text-xs">{labelOf(INJURY_BY_ID, p.injury)}</span>
              </NavLink>
              {activePatientId === p.id && (
                <ul className="ml-2 flex flex-col gap-0.5 border-l pl-2" aria-label={`${p.code} views`}>
                  <li><NavLink end to={`/patients/${p.id}`} className={linkClass} onClick={onNavigate}>Sessions</NavLink></li>
                  <li><NavLink to={`/patients/${p.id}/trends`} className={linkClass} onClick={onNavigate}>Trends</NavLink></li>
                  <li><NavLink to={`/patients/${p.id}/crsr`} className={linkClass} onClick={onNavigate}>CRS-R</NavLink></li>
                </ul>
              )}
            </li>
          ))}
          {patients?.length === 0 && <li className="px-2 py-1 text-xs text-muted-foreground">No patients yet</li>}
        </ul>
      </div>

      <div className="flex flex-col gap-1 border-t pt-3">
        <NavLink to="/settings" className={linkClass} onClick={onNavigate}>
          <SettingsIcon className="size-4" aria-hidden="true" /> Settings &amp; Data
        </NavLink>
        <button type="button" onClick={onShowShortcuts} className={linkClass({ isActive: false })}>
          <KeyboardIcon className="size-4" aria-hidden="true" /> Keyboard shortcuts <span className="ml-auto text-xs">?</span>
        </button>
        <LastExportIndicator />
      </div>
    </nav>
  )
}
