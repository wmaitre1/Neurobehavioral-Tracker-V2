import { useOutletContext } from 'react-router'
import type { Patient } from '@/domain/schemas'

export interface PatientOutletContext {
  patient: Patient
}

/** The patient loaded by PatientLayout, for its child routes. */
export function usePatientContext(): PatientOutletContext {
  return useOutletContext<PatientOutletContext>()
}
