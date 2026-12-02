import { z } from 'zod'
import { CRSR_SUBSCALES, crsrTotal, type CrsrSubscaleKey } from '../vocab'
import { baseRecord, isoDateTime } from './common'

function subscaleField(key: CrsrSubscaleKey) {
  const def = CRSR_SUBSCALES.find((s) => s.key === key)!
  return z
    .number()
    .int(`${def.label} must be a whole number`)
    .min(0, `${def.label} cannot be below 0`)
    .max(def.max, `${def.label} cannot be above ${def.max}`)
    .nullable()
}

export const crsrEntrySchema = baseRecord
  .extend({
    patientId: z.string().min(1),
    administeredAt: isoDateTime,
    administeredBy: z.string().trim().min(1, 'Enter who administered the CRS-R').max(4, 'Use up to 4 letters'),
    auditory: subscaleField('auditory'),
    visual: subscaleField('visual'),
    motor: subscaleField('motor'),
    oromotor: subscaleField('oromotor'),
    communication: subscaleField('communication'),
    arousal: subscaleField('arousal'),
    /** Computed; null unless all six subscales are present. */
    total: z.number().int().min(0).max(23).nullable(),
  })
  .refine((e) => e.total === crsrTotal(e), { message: 'Total does not match the subscale scores', path: ['total'] })
  .refine((e) => CRSR_SUBSCALES.some((s) => e[s.key] !== null), {
    message: 'Enter at least one subscale score',
    path: ['auditory'],
  })

export type CrsrEntry = z.infer<typeof crsrEntrySchema>
