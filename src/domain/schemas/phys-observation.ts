import { z } from 'zod'
import { PHYS_SIGNS, VITALS, type VitalKey } from '../vocab'
import { baseRecord, enumOf, isoDateTime } from './common'

function vitalField(key: VitalKey) {
  const def = VITALS.find((v) => v.key === key)!
  const [min, max] = def.hard
  return z
    .number()
    .min(min, `${def.label} must be at least ${min} ${def.unit}`)
    .max(max, `${def.label} must be at most ${max} ${def.unit}`)
    .nullable()
}

export const vitalsSchema = z
  .object({
    hr: vitalField('hr'),
    sbp: vitalField('sbp'),
    dbp: vitalField('dbp'),
    rr: vitalField('rr'),
    spo2: vitalField('spo2'),
    tempC: vitalField('tempC'),
  })
  .refine((v) => v.sbp === null || v.dbp === null || v.dbp < v.sbp, {
    message: 'DBP must be lower than SBP',
    path: ['dbp'],
  })

export type Vitals = z.infer<typeof vitalsSchema>

export const physObservationSchema = baseRecord
  .extend({
    sessionId: z.string().min(1),
    patientId: z.string().min(1),
    t: isoDateTime,
    vitals: vitalsSchema,
    signs: z.array(enumOf(PHYS_SIGNS)),
    linkedTrialId: z.string().nullable(),
    /** Vital keys outside the soft range that the clinician explicitly accepted. */
    acceptedWarnings: z.array(z.enum(['hr', 'sbp', 'dbp', 'rr', 'spo2', 'tempC'])),
  })
  .refine((o) => Object.values(o.vitals).some((v) => v !== null) || o.signs.length > 0, {
    message: 'Enter at least one vital sign or observed sign',
    path: ['vitals'],
  })

export type PhysObservation = z.infer<typeof physObservationSchema>
