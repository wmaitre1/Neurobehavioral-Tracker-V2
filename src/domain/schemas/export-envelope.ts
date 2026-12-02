import { z } from 'zod'
import { auditEventSchema } from './audit-event'
import { commandTrialSchema } from './command-trial'
import { isoDateTime } from './common'
import { crsrEntrySchema } from './crsr-entry'
import { patientSchema } from './patient'
import { physObservationSchema } from './phys-observation'
import { sessionSchema } from './session'
import { stimulusTrialSchema } from './stimulus-trial'

export const APP_ID = 'nbrt-v2'
export const SCHEMA_VERSION = 1

export const exportDataSchema = z.object({
  patients: z.array(patientSchema),
  sessions: z.array(sessionSchema),
  stimulusTrials: z.array(stimulusTrialSchema),
  commandTrials: z.array(commandTrialSchema),
  physObservations: z.array(physObservationSchema),
  crsrEntries: z.array(crsrEntrySchema),
  auditEvents: z.array(auditEventSchema),
})

export type ExportData = z.infer<typeof exportDataSchema>
export type TableName = keyof ExportData

export const exportEnvelopeSchema = z.object({
  app: z.literal(APP_ID),
  schemaVersion: z.number().int().min(1),
  exportedAt: isoDateTime,
  scope: z.union([z.literal('all'), z.object({ patientId: z.string() })]),
  counts: z.record(z.string(), z.number()),
  data: exportDataSchema,
})

export type ExportEnvelope = z.infer<typeof exportEnvelopeSchema>
