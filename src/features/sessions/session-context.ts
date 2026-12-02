import { useOutletContext } from 'react-router'
import type { Patient, Session } from '@/domain/schemas'

export interface SessionOutletContext {
  session: Session
  patient: Patient
  /** False once the session is closed; entry panels become read-only. */
  isOpen: boolean
}

export function useSessionContext(): SessionOutletContext {
  return useOutletContext<SessionOutletContext>()
}
