import { db } from '@/db/db'
import { ENTITY_SCHEMAS, type EntityName } from '@/domain/schemas'

export interface IntegrityResult {
  checked: number
  invalid: { table: string; id: string; message: string }[]
}

/** Re-validates every stored record against its schema. */
export async function runIntegrityCheck(): Promise<IntegrityResult> {
  const result: IntegrityResult = { checked: 0, invalid: [] }
  for (const table of Object.keys(ENTITY_SCHEMAS) as EntityName[]) {
    const rows = await (db[table] as unknown as { toArray: () => Promise<{ id: string }[]> }).toArray()
    for (const row of rows) {
      result.checked++
      const parsed = ENTITY_SCHEMAS[table].safeParse(row)
      if (!parsed.success) result.invalid.push({ table, id: row.id, message: parsed.error.issues[0]?.message ?? 'invalid' })
    }
  }
  return result
}

export interface MistapStats {
  created: number
  /** Trials edited, deleted or undone within 60 seconds of being created. */
  quicklyChanged: number
}

/** Mis-click rate from the audit trail (build plan §8). */
export async function mistapStats(): Promise<MistapStats> {
  const events = await db.auditEvents.toArray()
  const trialEntities = new Set(['stimulusTrials', 'commandTrials'])
  const createdAt = new Map<string, number>()
  for (const e of events) {
    if (trialEntities.has(e.entity) && e.action === 'create') createdAt.set(e.entityId, Date.parse(e.t))
  }
  const changed = new Set<string>()
  for (const e of events) {
    if (!trialEntities.has(e.entity) || (e.action !== 'update' && e.action !== 'delete')) continue
    const created = createdAt.get(e.entityId)
    if (created !== undefined && Date.parse(e.t) - created <= 60_000) changed.add(e.entityId)
  }
  return { created: createdAt.size, quicklyChanged: changed.size }
}
