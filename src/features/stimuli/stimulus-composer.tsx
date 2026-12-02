import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { toast } from 'sonner'
import { Section } from '@/components/section'
import { useStimulusTrials } from '@/db/queries'
import { softDeleteRecord } from '@/db/repo'
import { tenTrialBlockSeconds } from '@/domain/metrics'
import { isTextField, useHotkey } from '@/hooks/use-hotkey'
import { ClosedSessionNotice } from '@/features/sessions/closed-session-notice'
import { useSessionContext } from '@/features/sessions/session-context'
import { ResponsePicker } from './response-picker'
import { SaveBar } from './save-bar'
import { SessionTrialLog } from './session-trial-log'
import { SitePicker } from './site-picker'
import { StimulusPicker } from './stimulus-picker'
import { saveStimulusTrial } from './trial-actions'
import { describeTrial, draftFromTrial, EMPTY_DRAFT, isComplete, useTrialDraft } from './trial-draft'

/**
 * The core data-entry screen: Stimulus → Site → Response on one screen,
 * fully operable from the keyboard (Tab between groups, arrows within, Enter saves).
 */
export function StimulusComposer() {
  const { session, isOpen } = useSessionContext()
  const trials = useStimulusTrials(session.id) ?? []
  const { draft, update, reset } = useTrialDraft(EMPTY_DRAFT, session.id)
  const [justSaved, setJustSaved] = useState(false)
  const [highlightId, setHighlightId] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  const savingRef = useRef(false)
  const last = trials[0] ?? null

  useEffect(() => {
    if (!justSaved) return
    const timer = setTimeout(() => setJustSaved(false), 1500)
    return () => clearTimeout(timer)
  }, [justSaved])

  const focusGroup = (testId: string) => {
    const group = rootRef.current?.querySelector(`[data-testid="${testId}"]`)
    const target = group?.querySelector<HTMLInputElement>('input[type="radio"]:checked') ?? group?.querySelector<HTMLInputElement>('input[type="radio"]')
    target?.focus()
  }

  const save = async (toSave = draft) => {
    if (!isOpen || !isComplete(toSave) || savingRef.current) return
    savingRef.current = true
    try {
      const trial = await saveStimulusTrial(session, toSave)
      setHighlightId(trial.id)
      setJustSaved(true)
      setAnnouncement(`Trial ${trials.length + 1} saved: ${describeTrial(trial)}`)
      reset(EMPTY_DRAFT)
      requestAnimationFrame(() => focusGroup('stimulus-group'))
    } catch (error) {
      toast.error(`Not saved: ${(error as Error).message}`)
    } finally {
      savingRef.current = false
    }
  }

  const sameAgain = () => {
    if (last) void save(draftFromTrial(last))
  }

  const repeatStimulus = () => {
    if (!last) return
    reset({ ...EMPTY_DRAFT, stimulus: last.stimulus, site: last.site })
    requestAnimationFrame(() => focusGroup('response-group'))
  }

  const undoLast = async () => {
    if (!last) return
    await softDeleteRecord('stimulusTrials', last.id)
    setAnnouncement(`Undone: ${describeTrial(last)}`)
    toast('Last trial undone')
  }

  useHotkey('Enter', sameAgain, { mod: true, enabled: isOpen && last !== null })
  useHotkey('z', () => void undoLast(), { mod: true, enabled: isOpen && last !== null })

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' || event.ctrlKey || event.metaKey || event.altKey) return
    const target = event.target as HTMLElement
    if (isTextField(target) || target.tagName === 'BUTTON' || target.getAttribute('role') === 'button') return
    event.preventDefault()
    void save()
  }

  const blockSeconds = tenTrialBlockSeconds(trials)

  return (
    // Capture phase: React Aria's radio handling stops Enter from bubbling.
    <div ref={rootRef} onKeyDownCapture={onKeyDown} className="flex flex-col gap-4">
      {!isOpen && <ClosedSessionNotice />}
      {/* One surface, three full-width bands separated by rules: Stimulus → Site → Response. */}
      <section aria-label="New stimulus trial" className="rounded-xl border bg-card shadow-card">
        <fieldset disabled={!isOpen} className="divide-y">
          <legend className="sr-only">New stimulus trial</legend>
          <div className="px-5 py-3">
            <StimulusPicker value={draft.stimulus} onChange={(stimulus) => update({ stimulus })} />
          </div>
          <div className="px-5 py-3">
            <SitePicker stimulus={draft.stimulus} value={draft.site} onChange={(site) => update({ site })} />
          </div>
          <div className="px-5 py-3">
            <ResponsePicker value={draft.response} onChange={(response) => update({ response })} />
          </div>
        </fieldset>
        <SaveBar
          draft={draft}
          onDraftChange={update}
          justSaved={justSaved}
          canRepeat={last !== null}
          lastLabel={last ? describeTrial(last) : null}
          onSave={() => void save()}
          onSameAgain={sameAgain}
          onRepeatStimulus={repeatStimulus}
          disabled={!isOpen}
        />
      </section>

      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>

      <Section
        title={`This session (${trials.length})`}
        description={blockSeconds !== null ? `First 10 trials took ${Math.floor(blockSeconds / 60)} min ${blockSeconds % 60} s.` : undefined}
      >
        <SessionTrialLog sessionId={session.id} trials={trials} editable={isOpen} highlightId={highlightId} />
      </Section>
    </div>
  )
}
