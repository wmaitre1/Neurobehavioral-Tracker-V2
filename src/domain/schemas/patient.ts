import { z } from 'zod'
import { INJURY_TYPES } from '../vocab'
import { baseRecord, enumOf, isoDate } from './common'

/** Demo codes are generated (DEMO-XXXX). Names and initials are never stored. */
export const PATIENT_CODE_PATTERN = /^DEMO-[A-Z0-9]{4}$/

export const patientSchema = baseRecord.extend({
  code: z.string().regex(PATIENT_CODE_PATTERN, 'Patient code must look like DEMO-7F3K'),
  injury: enumOf(INJURY_TYPES),
  onsetDate: isoDate.nullable(),
})

export type Patient = z.infer<typeof patientSchema>
