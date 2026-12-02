import { z } from 'zod'
import { isoDateTime } from './common'

export const ENTITY_NAMES = [
  'patients',
  'sessions',
  'stimulusTrials',
  'commandTrials',
  'physObservations',
  'crsrEntries',
] as const

export type EntityName = (typeof ENTITY_NAMES)[number]

export const auditEventSchema = z.object({
  id: z.string().min(1),
  entity: z.enum([...ENTITY_NAMES, 'import']),
  entityId: z.string(),
  action: z.enum(['create', 'update', 'delete', 'restore', 'import']),
  before: z.unknown().nullable(),
  after: z.unknown().nullable(),
  t: isoDateTime,
  /** Clinician initials when known. */
  user: z.string().nullable(),
})

export type AuditEvent = z.infer<typeof auditEventSchema>
