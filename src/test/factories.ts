import { createRecord } from '@/db/repo'
import type { Patient, Session } from '@/domain/schemas'

export const T0 = '2026-12-01T10:00:00.000Z'

export async function makePatient(): Promise<Patient> {
  return createRecord('patients', { code: 'DEMO-AB12', injury: 'tbi', onsetDate: '2026-11-01' })
}

export async function makeSession(patient: Patient): Promise<Session> {
  return createRecord('sessions', {
    patientId: patient.id,
    clinician: 'AB',
    discipline: 'OT',
    start: T0,
    end: null,
    position: 'supine',
    eyeState: 'closed',
    confounders: ['sedating_medication'],
    notes: '',
    status: 'open',
  })
}

export const base = (id: string = crypto.randomUUID()) => ({ id, createdAt: T0, updatedAt: T0, deletedAt: null })
