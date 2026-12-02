import { indexById, type Option } from './types'
import type { CommandRequirement } from './commands'

export const DISCIPLINES = [
  { id: 'OT', label: 'OT' },
  { id: 'PT', label: 'PT' },
  { id: 'SLP', label: 'SLP' },
] as const satisfies readonly Option[]
export type DisciplineId = (typeof DISCIPLINES)[number]['id']

export const INJURY_TYPES = [
  { id: 'tbi', label: 'TBI' },
  { id: 'anoxic', label: 'Anoxic / hypoxic' },
  { id: 'cva', label: 'CVA' },
  { id: 'other_abi', label: 'Other ABI' },
] as const satisfies readonly Option[]
export type InjuryTypeId = (typeof INJURY_TYPES)[number]['id']
export const INJURY_BY_ID = indexById<Option>(INJURY_TYPES)

export const POSITIONS = [
  { id: 'supine', label: 'Supine' },
  { id: 'hob_elevated', label: 'HOB elevated' },
  { id: 'sitting', label: 'Sitting' },
  { id: 'standing', label: 'Standing' },
] as const satisfies readonly Option[]
export type PositionId = (typeof POSITIONS)[number]['id']
export const POSITION_BY_ID = indexById<Option>(POSITIONS)

/** Eye state is mutually exclusive, so it is a radio group, not a confounder toggle. */
export const EYE_STATES = [
  { id: 'closed', label: 'Eyes closed' },
  { id: 'intermittent', label: 'Eyes intermittently open' },
  { id: 'spontaneous', label: 'Eyes spontaneously open' },
] as const satisfies readonly Option[]
export type EyeStateId = (typeof EYE_STATES)[number]['id']
export const EYE_STATE_BY_ID = indexById<Option>(EYE_STATES)

export type ConfounderGroupId = 'state' | 'medical' | 'access'

export interface Confounder extends Option {
  group: ConfounderGroupId
  /** Short label for chips in the context bar and charts. */
  short: string
  /** For access limits: the command requirement this limit affects. */
  limits?: CommandRequirement
}

export const CONFOUNDER_GROUPS: readonly Option<ConfounderGroupId>[] = [
  { id: 'state', label: 'State' },
  { id: 'medical', label: 'Medical' },
  { id: 'access', label: 'Access limits' },
]

export const CONFOUNDERS = [
  { id: 'fatigue', label: 'Fatigue', short: 'Fatigue', group: 'state' },
  { id: 'poor_sleep', label: 'Poor sleep', short: 'Poor sleep', group: 'state' },
  { id: 'pain', label: 'Pain', short: 'Pain', group: 'state' },
  { id: 'agitation', label: 'Agitation', short: 'Agitation', group: 'state' },
  { id: 'fever_illness', label: 'Fever / illness', short: 'Fever', group: 'state' },
  { id: 'sedating_medication', label: 'Sedating medication', short: 'Sedated', group: 'medical' },
  { id: 'recent_seizure', label: 'Recent seizure', short: 'Seizure', group: 'medical' },
  { id: 'tracheostomy', label: 'Tracheostomy', short: 'Trach', group: 'medical', limits: 'oromotor' },
  { id: 'ventilator', label: 'Ventilator', short: 'Vent', group: 'medical' },
  { id: 'motor_limitation', label: 'Motor limitation', short: 'Motor limit', group: 'access', limits: 'motor' },
  { id: 'visual_limitation', label: 'Visual limitation', short: 'Visual limit', group: 'access', limits: 'vision' },
  { id: 'hearing_limitation', label: 'Hearing limitation', short: 'Hearing limit', group: 'access' },
  { id: 'language_limitation', label: 'Language limitation', short: 'Language limit', group: 'access' },
] as const satisfies readonly Confounder[]

export type ConfounderId = (typeof CONFOUNDERS)[number]['id']
export const CONFOUNDER_BY_ID = indexById<Confounder>(CONFOUNDERS)

export function confoundersInGroup(group: ConfounderGroupId): Confounder[] {
  return CONFOUNDERS.filter((confounder: Confounder) => confounder.group === group)
}

/** Command requirements that the session's confounders limit. */
export function limitedRequirements(confounderIds: readonly string[]): Set<CommandRequirement> {
  const limited = new Set<CommandRequirement>()
  for (const id of confounderIds) {
    const limit = CONFOUNDER_BY_ID[id]?.limits
    if (limit) limited.add(limit)
  }
  return limited
}
