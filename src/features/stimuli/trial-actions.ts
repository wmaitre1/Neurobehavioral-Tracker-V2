import { db } from '@/db/db'
import { createRecord, restoreRecord, softDeleteRecord, updateRecord } from '@/db/repo'
import { deriveTrialFields } from '@/domain/derive'
import type { Session, StimulusTrial } from '@/domain/schemas'
import { toastWithUndo } from '@/lib/undo-toast'
import { describeTrial, type TrialDraft } from './trial-draft'

type CompleteDraft = TrialDraft & { stimulus: string; site: string; response: string }

/** repeatIdx counts consecutive presentations of the same stimulus at the same site. */
async function nextRepeatIdx(sessionId: string, stimulus: string, site: string): Promise<number> {
  const trials = (await db.stimulusTrials.where('sessionId').equals(sessionId).sortBy('t')).filter((t) => !t.deletedAt)
  const previous = trials.at(-1)
  return previous && previous.stimulus === stimulus && previous.site === site ? previous.repeatIdx + 1 : 0
}

export async function saveStimulusTrial(session: Session, draft: CompleteDraft): Promise<StimulusTrial> {
  const trial = await createRecord('stimulusTrials', {
    sessionId: session.id,
    patientId: session.patientId,
    t: new Date().toISOString(),
    stimulus: draft.stimulus as StimulusTrial['stimulus'],
    site: draft.site as StimulusTrial['site'],
    response: draft.response as StimulusTrial['response'],
    ...deriveTrialFields(draft.stimulus, draft.response),
    latency: (draft.latency ?? null) as StimulusTrial['latency'],
    salient: draft.salient,
    repeatIdx: await nextRepeatIdx(session.id, draft.stimulus, draft.site),
  })
  toastWithUndo(`Saved: ${describeTrial(trial)}`, () => softDeleteRecord('stimulusTrials', trial.id))
  return trial
}

export async function updateStimulusTrial(trial: StimulusTrial, draft: CompleteDraft): Promise<void> {
  await updateRecord('stimulusTrials', trial.id, {
    stimulus: draft.stimulus as StimulusTrial['stimulus'],
    site: draft.site as StimulusTrial['site'],
    response: draft.response as StimulusTrial['response'],
    ...deriveTrialFields(draft.stimulus, draft.response),
    latency: (draft.latency ?? null) as StimulusTrial['latency'],
    salient: draft.salient,
  })
}

export async function deleteStimulusTrial(trial: StimulusTrial): Promise<void> {
  await softDeleteRecord('stimulusTrials', trial.id)
  toastWithUndo(`Deleted: ${describeTrial(trial)}`, () => restoreRecord('stimulusTrials', trial.id))
}
