import { indexById, type Option } from './types'

export type VitalKey = 'hr' | 'sbp' | 'dbp' | 'rr' | 'spo2' | 'tempC'

export interface VitalDef {
  key: VitalKey
  label: string
  unit: string
  /** Values outside the hard range are impossible and are blocked. */
  hard: [min: number, max: number]
  /** Values outside the soft range are implausible and need an "Accept anyway". */
  soft: [min: number, max: number]
  step: number
}

export const VITALS: readonly VitalDef[] = [
  { key: 'hr', label: 'HR', unit: 'bpm', hard: [20, 300], soft: [40, 150], step: 1 },
  { key: 'sbp', label: 'SBP', unit: 'mmHg', hard: [40, 300], soft: [80, 200], step: 1 },
  { key: 'dbp', label: 'DBP', unit: 'mmHg', hard: [20, 200], soft: [40, 120], step: 1 },
  { key: 'rr', label: 'RR', unit: '/min', hard: [2, 80], soft: [8, 35], step: 1 },
  { key: 'spo2', label: 'SpO₂', unit: '%', hard: [50, 100], soft: [88, 100], step: 1 },
  { key: 'tempC', label: 'Temp', unit: '°C', hard: [30, 45], soft: [35, 39], step: 0.1 },
]

export const VITAL_BY_KEY = Object.fromEntries(VITALS.map((v) => [v.key, v])) as Record<VitalKey, VitalDef>

export const PHYS_SIGNS = [
  { id: 'hr_change', label: 'HR change' },
  { id: 'bp_change', label: 'BP change' },
  { id: 'rr_change', label: 'RR change' },
  { id: 'spo2_change', label: 'SpO₂ change' },
  { id: 'sweating', label: 'Sweating' },
  { id: 'flushing', label: 'Flushing' },
  { id: 'pupillary_change', label: 'Pupillary change' },
  { id: 'agitation', label: 'Agitation / restlessness' },
  { id: 'posturing', label: 'Posturing' },
  { id: 'respiratory_distress', label: 'Respiratory distress' },
] as const satisfies readonly Option[]

export type PhysSignId = (typeof PHYS_SIGNS)[number]['id']
export const PHYS_SIGN_BY_ID = indexById<Option>(PHYS_SIGNS)

export function cToF(c: number): number {
  return Math.round((c * 9) / 5 * 10 + 320) / 10
}

export function fToC(f: number): number {
  return Math.round(((f - 32) * 5) / 9 * 10) / 10
}
