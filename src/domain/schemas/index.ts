export * from './common'
export * from './patient'
export * from './session'
export * from './stimulus-trial'
export * from './command-trial'
export * from './phys-observation'
export * from './crsr-entry'
export * from './audit-event'
export * from './export-envelope'

import { commandTrialSchema } from './command-trial'
import { crsrEntrySchema } from './crsr-entry'
import { patientSchema } from './patient'
import { physObservationSchema } from './phys-observation'
import { sessionSchema } from './session'
import { stimulusTrialSchema } from './stimulus-trial'

/** One schema per stored entity table, used by the repository and importer. */
export const ENTITY_SCHEMAS = {
  patients: patientSchema,
  sessions: sessionSchema,
  stimulusTrials: stimulusTrialSchema,
  commandTrials: commandTrialSchema,
  physObservations: physObservationSchema,
  crsrEntries: crsrEntrySchema,
} as const
