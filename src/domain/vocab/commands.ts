import { indexById, type Option } from './types'

/** Abilities a command depends on. Used to flag commands against access limits. */
export type CommandRequirement = 'vision' | 'motor' | 'oromotor'

export interface CommandOption extends Option {
  requires: readonly CommandRequirement[]
}

export const CUSTOM_COMMAND_ID = 'custom'

/** The 31 V1 commands, tagged with what each one needs. */
export const COMMANDS = [
  { id: 'open_eyes', label: 'Open your eyes', requires: [] },
  { id: 'close_eyes', label: 'Close your eyes', requires: [] },
  { id: 'look_at_me', label: 'Look at me', requires: ['vision'] },
  { id: 'look_right', label: 'Look right', requires: ['vision'] },
  { id: 'look_left', label: 'Look left', requires: ['vision'] },
  { id: 'look_up', label: 'Look up', requires: ['vision'] },
  { id: 'look_down', label: 'Look down', requires: ['vision'] },
  { id: 'turn_head_right', label: 'Turn head right', requires: ['motor'] },
  { id: 'turn_head_left', label: 'Turn head left', requires: ['motor'] },
  { id: 'nod_head', label: 'Nod your head', requires: ['motor'] },
  { id: 'open_mouth', label: 'Open your mouth', requires: ['oromotor'] },
  { id: 'close_mouth', label: 'Close your mouth', requires: ['oromotor'] },
  { id: 'stick_out_tongue', label: 'Stick out your tongue', requires: ['oromotor'] },
  { id: 'smile', label: 'Smile', requires: ['oromotor'] },
  { id: 'squeeze_hand', label: 'Squeeze my hand', requires: ['motor'] },
  { id: 'release_hand', label: 'Release my hand', requires: ['motor'] },
  { id: 'lift_arm', label: 'Lift your arm', requires: ['motor'] },
  { id: 'bend_elbow', label: 'Bend your elbow', requires: ['motor'] },
  { id: 'straighten_arm', label: 'Straighten your arm', requires: ['motor'] },
  { id: 'make_fist', label: 'Make a fist', requires: ['motor'] },
  { id: 'open_hand', label: 'Open your hand', requires: ['motor'] },
  { id: 'show_thumb', label: 'Show me your thumb', requires: ['motor'] },
  { id: 'move_leg', label: 'Move your leg', requires: ['motor'] },
  { id: 'lift_leg', label: 'Lift your leg', requires: ['motor'] },
  { id: 'bend_knee', label: 'Bend your knee', requires: ['motor'] },
  { id: 'straighten_knee', label: 'Straighten your knee', requires: ['motor'] },
  { id: 'move_foot', label: 'Move your foot', requires: ['motor'] },
  { id: 'wiggle_toes', label: 'Wiggle your toes', requires: ['motor'] },
  { id: 'reach_object', label: 'Reach for object', requires: ['motor', 'vision'] },
  { id: 'touch_object', label: 'Touch object', requires: ['motor', 'vision'] },
  { id: 'take_object', label: 'Take / hold object', requires: ['motor', 'vision'] },
] as const satisfies readonly CommandOption[]

export const COMMAND_BY_ID = indexById<CommandOption>(COMMANDS)

export const COMMAND_RESULTS = [
  { id: 'correct', label: 'Correct', key: 'c' },
  { id: 'incorrect', label: 'Incorrect', key: 'i' },
  { id: 'no_response', label: 'No response', key: 'n' },
  { id: 'equivocal', label: 'Equivocal', key: 'e' },
] as const

export type CommandResultId = (typeof COMMAND_RESULTS)[number]['id']
export const COMMAND_RESULT_BY_ID = indexById(COMMAND_RESULTS)

/** Display label for a command trial, using the custom text when present. */
export function commandLabel(commandId: string, customText?: string | null): string {
  if (commandId === CUSTOM_COMMAND_ID) return customText ? `Custom: ${customText}` : 'Custom'
  return COMMAND_BY_ID[commandId]?.label ?? commandId
}
