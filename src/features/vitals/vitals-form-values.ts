import type { FieldIssue } from '@/db/validation-error'
import type { Vitals } from '@/domain/schemas'
import { fToC, VITALS, type VitalKey } from '@/domain/vocab'

export type VitalInputs = Record<VitalKey, string>

export const EMPTY_INPUTS: VitalInputs = { hr: '', sbp: '', dbp: '', rr: '', spo2: '', tempC: '' }

/**
 * Parses text inputs into numbers. Temperature is entered in the preferred unit
 * and always stored in °C.
 */
export function parseVitalInputs(inputs: VitalInputs, tempUnit: 'C' | 'F'): { vitals: Vitals; issues: FieldIssue[] } {
  const issues: FieldIssue[] = []
  const vitals = {} as Vitals
  for (const def of VITALS) {
    const raw = inputs[def.key].trim()
    if (raw === '') {
      vitals[def.key] = null
      continue
    }
    const value = Number(raw)
    if (!Number.isFinite(value)) {
      issues.push({ path: `vitals.${def.key}`, message: `${def.label} must be a number` })
      vitals[def.key] = null
      continue
    }
    vitals[def.key] = def.key === 'tempC' && tempUnit === 'F' ? fToC(value) : value
  }
  return { vitals, issues }
}
