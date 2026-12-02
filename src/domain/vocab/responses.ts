import { indexById, type Option } from './types'

export type ResponseGroupId = 'none' | 'arousal' | 'visual' | 'motor' | 'oral_verbal' | 'other'

/**
 * Derived class used only for analytics (response-rate charts).
 * It is descriptive and never maps to a diagnostic category.
 */
export type ResponseClass = 'none' | 'reflexive' | 'localizing' | 'other'

export interface ResponseOption extends Option {
  group: ResponseGroupId
  responseClass: ResponseClass
}

export const RESPONSE_GROUPS: readonly Option<ResponseGroupId>[] = [
  { id: 'none', label: 'No response' },
  { id: 'arousal', label: 'Arousal' },
  { id: 'visual', label: 'Visual' },
  { id: 'motor', label: 'Motor' },
  { id: 'oral_verbal', label: 'Oral / verbal' },
  { id: 'other', label: 'Other' },
]

/**
 * The 18 V1 responses, grouped by domain.
 * Definitions are DRAFT wording pending clinical review (see build plan §10).
 */
export const RESPONSES = [
  { id: 'no_response', label: 'No response', group: 'none', responseClass: 'none', definition: 'No observable change during or within the observation window after the stimulus.' },
  { id: 'eye_opening', label: 'Eye opening', group: 'arousal', responseClass: 'reflexive', definition: 'Eyes open, or open wider, in response to the stimulus.' },
  { id: 'increased_alertness', label: 'Increased alertness', group: 'arousal', responseClass: 'reflexive', definition: 'A visible increase in arousal (e.g. eyes open longer, more movement) without a directed response.' },
  { id: 'blink_startle', label: 'Blink / startle', group: 'arousal', responseClass: 'reflexive', definition: 'Eyelid flutter, blink or whole-body startle immediately after the stimulus.' },
  { id: 'fixation', label: 'Fixation', group: 'visual', responseClass: 'localizing', definition: 'Eyes move from the starting point and hold on the target for more than 2 seconds.' },
  { id: 'pursuit_tracking', label: 'Pursuit / tracking', group: 'visual', responseClass: 'localizing', definition: 'Eyes follow a moving target without losing it.' },
  { id: 'looks_toward', label: 'Looks toward stimulus', group: 'visual', responseClass: 'localizing', definition: 'Head and/or eyes turn toward the side or source of the stimulus.' },
  { id: 'extension_posturing', label: 'Extension / posturing', group: 'motor', responseClass: 'reflexive', definition: 'Stereotyped extension of one or more limbs.' },
  { id: 'flexion_posturing', label: 'Flexion / posturing', group: 'motor', responseClass: 'reflexive', definition: 'Stereotyped slow flexion of one or more limbs.' },
  { id: 'withdrawal', label: 'Withdrawal', group: 'motor', responseClass: 'reflexive', definition: 'The stimulated limb moves away from the stimulus.' },
  { id: 'localization', label: 'Localization', group: 'motor', responseClass: 'localizing', definition: 'The non-stimulated limb moves to the stimulated site, or the limb moves to reach or push the stimulus away.' },
  { id: 'purposeful_movement', label: 'Purposeful movement', group: 'motor', responseClass: 'localizing', definition: 'A movement that is clearly goal-directed and related to the stimulus.' },
  { id: 'automatic_motor', label: 'Automatic motor behavior', group: 'motor', responseClass: 'localizing', definition: 'An automatic, well-learned movement (e.g. scratching, pulling at a sheet) related to the stimulus.' },
  { id: 'grimace', label: 'Grimace', group: 'oral_verbal', responseClass: 'reflexive', definition: 'Facial grimace or frown after the stimulus.' },
  { id: 'oral_movement', label: 'Oral movement', group: 'oral_verbal', responseClass: 'reflexive', definition: 'Chewing, lip, jaw or tongue movement after the stimulus.' },
  { id: 'vocalization', label: 'Vocalization', group: 'oral_verbal', responseClass: 'reflexive', definition: 'A non-word sound (e.g. groan, moan) after the stimulus.' },
  { id: 'intelligible_verbalization', label: 'Intelligible verbalization', group: 'oral_verbal', responseClass: 'localizing', definition: 'A recognizable word or phrase.' },
  { id: 'other', label: 'Other', group: 'other', responseClass: 'other', definition: 'Any other observed change. Describe it in the session notes.' },
] as const satisfies readonly ResponseOption[]

export type ResponseId = (typeof RESPONSES)[number]['id']
export const RESPONSE_BY_ID = indexById<ResponseOption>(RESPONSES)

export function responsesInGroup(group: ResponseGroupId): ResponseOption[] {
  return RESPONSES.filter((response: ResponseOption) => response.group === group)
}
