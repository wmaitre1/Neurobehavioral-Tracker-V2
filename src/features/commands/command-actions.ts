import { createRecord, restoreRecord, softDeleteRecord } from '@/db/repo'
import type { CommandTrial, Session } from '@/domain/schemas'
import { COMMAND_RESULT_BY_ID, commandLabel, CUSTOM_COMMAND_ID, type CommandResultId } from '@/domain/vocab'
import { toastWithUndo } from '@/lib/undo-toast'

export function describeCommandTrial(t: Pick<CommandTrial, 'command' | 'customText' | 'result'>): string {
  return `${commandLabel(t.command, t.customText)} · ${COMMAND_RESULT_BY_ID[t.result]?.label ?? t.result}`
}

export async function saveCommandTrial(
  session: Session,
  command: string,
  customText: string,
  result: CommandResultId,
): Promise<CommandTrial> {
  const trial = await createRecord('commandTrials', {
    sessionId: session.id,
    patientId: session.patientId,
    t: new Date().toISOString(),
    command,
    customText: command === CUSTOM_COMMAND_ID ? customText.trim() : null,
    result,
  })
  toastWithUndo(`Saved: ${describeCommandTrial(trial)}`, () => softDeleteRecord('commandTrials', trial.id))
  return trial
}

export async function deleteCommandTrial(trial: CommandTrial): Promise<void> {
  await softDeleteRecord('commandTrials', trial.id)
  toastWithUndo(`Deleted: ${describeCommandTrial(trial)}`, () => restoreRecord('commandTrials', trial.id))
}
