import { useCallback, useState } from 'react'
import { isValidSiteForStimulus, LATENCY_BY_ID, RESPONSE_BY_ID, SITE_BY_ID, STIMULUS_BY_ID, labelOf } from '@/domain/vocab'
import type { StimulusTrial } from '@/domain/schemas'

export interface TrialDraft {
  stimulus: string | null
  site: string | null
  response: string | null
  latency: string | null
  salient: boolean
}

export const EMPTY_DRAFT: TrialDraft = { stimulus: null, site: null, response: null, latency: null, salient: false }

export function isComplete(draft: TrialDraft): draft is TrialDraft & { stimulus: string; site: string; response: string } {
  return Boolean(draft.stimulus && draft.site && draft.response && isValidSiteForStimulus(draft.stimulus, draft.site))
}

/** "Cold · R hand · Withdrawal" */
export function describeTrial(t: Pick<TrialDraft, 'stimulus' | 'site' | 'response'> & { latency?: string | null }): string {
  const parts = [labelOf(STIMULUS_BY_ID, t.stimulus), labelOf(SITE_BY_ID, t.site), labelOf(RESPONSE_BY_ID, t.response)]
  if (t.latency) parts.push(labelOf(LATENCY_BY_ID, t.latency))
  return parts.join(' · ')
}

export function draftFromTrial(trial: StimulusTrial): TrialDraft {
  return {
    stimulus: trial.stimulus,
    site: trial.site,
    response: trial.response,
    latency: trial.latency,
    salient: trial.salient,
  }
}

/**
 * Unsaved drafts per session, kept in memory so switching to Commands or Vitals and
 * back doesn't lose a half-entered trial. Cleared on page reload, never persisted.
 */
const savedDrafts = new Map<string, TrialDraft>()

/**
 * Draft state for the composer. Changing the stimulus drops a site that is no longer valid.
 * Pass `persistKey` (the session id) to keep the draft across tab switches.
 */
export function useTrialDraft(initial: TrialDraft = EMPTY_DRAFT, persistKey?: string) {
  const [draft, setDraftState] = useState<TrialDraft>(() => (persistKey && savedDrafts.get(persistKey)) || initial)

  const setDraft = useCallback(
    (updater: TrialDraft | ((current: TrialDraft) => TrialDraft)) => {
      setDraftState((current) => {
        const next = typeof updater === 'function' ? updater(current) : updater
        if (persistKey) savedDrafts.set(persistKey, next)
        return next
      })
    },
    [persistKey],
  )

  const update = useCallback(
    (patch: Partial<TrialDraft>) => {
      setDraft((current) => {
        const next = { ...current, ...patch }
        if (patch.stimulus !== undefined && next.site && next.stimulus && !isValidSiteForStimulus(next.stimulus, next.site)) {
          next.site = null
        }
        if (patch.stimulus === null) next.site = null
        if (patch.response === 'no_response') next.latency = null
        return next
      })
    },
    [setDraft],
  )

  const reset = useCallback((next: TrialDraft = EMPTY_DRAFT) => setDraft(next), [setDraft])

  return { draft, update, reset }
}
