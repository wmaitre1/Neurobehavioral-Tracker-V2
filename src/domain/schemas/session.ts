import { z } from 'zod'
import { CONFOUNDERS, DISCIPLINES, EYE_STATES, POSITIONS } from '../vocab'
import { baseRecord, enumOf, isoDateTime } from './common'

export const SESSION_NOTES_MAX = 500

export const sessionSchema = baseRecord
  .extend({
    patientId: z.string().min(1),
    clinician: z
      .string()
      .trim()
      .max(4, 'Use up to 4 letters')
      .regex(/^[A-Za-z]*$/, 'Letters only'),
    discipline: enumOf(DISCIPLINES),
    start: isoDateTime,
    end: isoDateTime.nullable(),
    position: enumOf(POSITIONS),
    eyeState: enumOf(EYE_STATES).nullable(),
    confounders: z.array(enumOf(CONFOUNDERS)).refine((list) => new Set(list).size === list.length, 'Duplicate confounder'),
    notes: z.string().max(SESSION_NOTES_MAX, `Notes must be ${SESSION_NOTES_MAX} characters or fewer`),
    status: z.enum(['open', 'closed']),
  })
  .refine((s) => !s.end || s.end >= s.start, { message: 'End time must be after the start time', path: ['end'] })

export type Session = z.infer<typeof sessionSchema>
