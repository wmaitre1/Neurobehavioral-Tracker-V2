import { describe, expect, it } from 'vitest'
import { makePatient, makeSession } from '@/test/factories'
import { setPrefs } from '@/lib/prefs'
import { db } from './db'
import { createRecord, deletePatientCascade, restoreRecord, softDeleteRecord, updateRecord } from './repo'
import { ValidationError } from './validation-error'

describe('repository', () => {
  it('writes an audit event with the clinician for every create', async () => {
    setPrefs({ clinician: 'JS' })
    const patient = await makePatient()
    const events = await db.auditEvents.where('entityId').equals(patient.id).toArray()
    expect(events).toHaveLength(1)
    expect(events[0]).toMatchObject({ action: 'create', entity: 'patients', user: 'JS', before: null })
  })

  it('rejects invalid records with field issues and writes nothing', async () => {
    const patient = await makePatient()
    const session = await makeSession(patient)
    await expect(
      createRecord('crsrEntries', {
        patientId: patient.id,
        administeredAt: session.start,
        administeredBy: 'AB',
        auditory: 99,
        visual: null,
        motor: null,
        oromotor: null,
        communication: null,
        arousal: null,
        total: null,
      }),
    ).rejects.toBeInstanceOf(ValidationError)
    expect(await db.crsrEntries.count()).toBe(0)
  })

  it('records before and after on update', async () => {
    const patient = await makePatient()
    const session = await makeSession(patient)
    await updateRecord('sessions', session.id, { position: 'sitting' })
    const update = (await db.auditEvents.where('entityId').equals(session.id).toArray()).find((e) => e.action === 'update')
    expect((update?.before as { position: string }).position).toBe('supine')
    expect((update?.after as { position: string }).position).toBe('sitting')
  })

  it('soft-deletes and restores (undo)', async () => {
    const patient = await makePatient()
    await softDeleteRecord('patients', patient.id)
    expect((await db.patients.get(patient.id))?.deletedAt).not.toBeNull()
    await restoreRecord('patients', patient.id)
    expect((await db.patients.get(patient.id))?.deletedAt).toBeNull()
  })

  it('deletes a patient and all their records, leaving only a content-free audit row', async () => {
    const patient = await makePatient()
    await makeSession(patient)
    const other = await createRecord('patients', { code: 'DEMO-ZZ99', injury: 'cva', onsetDate: null })
    await deletePatientCascade(patient.id)
    expect(await db.patients.get(patient.id)).toBeUndefined()
    expect(await db.sessions.count()).toBe(0)
    expect(await db.patients.get(other.id)).toBeDefined()
    const remaining = await db.auditEvents.where('entityId').equals(patient.id).toArray()
    expect(remaining).toHaveLength(1)
    expect(remaining[0]).toMatchObject({ action: 'delete', before: null, after: null })
  })
})
