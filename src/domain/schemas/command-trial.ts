import { z } from 'zod'
import { COMMAND_RESULTS, COMMANDS, CUSTOM_COMMAND_ID } from '../vocab'
import { baseRecord, enumOf, isoDateTime } from './common'

export const CUSTOM_TEXT_MAX = 40

const commandIds = [...COMMANDS.map((c) => c.id as string), CUSTOM_COMMAND_ID] as unknown as [string, ...string[]]

export const commandTrialSchema = baseRecord
  .extend({
    sessionId: z.string().min(1),
    patientId: z.string().min(1),
    t: isoDateTime,
    command: z.enum(commandIds),
    customText: z.string().trim().max(CUSTOM_TEXT_MAX).nullable(),
    result: enumOf(COMMAND_RESULTS),
  })
  .superRefine((trial, ctx) => {
    if (trial.command === CUSTOM_COMMAND_ID && !trial.customText) {
      ctx.addIssue({ code: 'custom', path: ['customText'], message: 'Describe the custom command' })
    }
    if (trial.command !== CUSTOM_COMMAND_ID && trial.customText) {
      ctx.addIssue({ code: 'custom', path: ['customText'], message: 'Custom text is only for custom commands' })
    }
  })

export type CommandTrial = z.infer<typeof commandTrialSchema>
