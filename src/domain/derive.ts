import { RESPONSE_BY_ID, STIMULUS_BY_ID, VITALS, type VitalKey } from './vocab'
import type { ModalityId, ResponseClass } from './vocab'
import type { Vitals } from './schemas'

/** Analytics fields derived from a stimulus + response pair. */
export function deriveTrialFields(stimulus: string, response: string): {
  modality: ModalityId
  responseClass: ResponseClass
} {
  const stimulusDef = STIMULUS_BY_ID[stimulus]
  const responseDef = RESPONSE_BY_ID[response]
  if (!stimulusDef) throw new Error(`Unknown stimulus: ${stimulus}`)
  if (!responseDef) throw new Error(`Unknown response: ${response}`)
  return { modality: stimulusDef.modality as ModalityId, responseClass: responseDef.responseClass }
}

/** Vital keys whose values fall outside the plausible (soft) range. */
export function softWarnings(vitals: Partial<Vitals>): VitalKey[] {
  const warnings: VitalKey[] = []
  for (const def of VITALS) {
    const value = vitals[def.key]
    if (value === null || value === undefined) continue
    const [min, max] = def.soft
    if (value < min || value > max) warnings.push(def.key)
  }
  return warnings
}

/** A random demo patient code such as DEMO-7F3K (no ambiguous 0/O/1/I). */
export function generatePatientCode(existing: ReadonlySet<string> = new Set()): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  for (let attempt = 0; attempt < 1000; attempt++) {
    const bytes = crypto.getRandomValues(new Uint8Array(4))
    const code = 'DEMO-' + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')
    if (!existing.has(code)) return code
  }
  throw new Error('Could not generate a unique patient code')
}
