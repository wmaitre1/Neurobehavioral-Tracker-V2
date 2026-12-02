import { CheckIcon, RepeatIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { MOD_LABEL } from '@/hooks/use-hotkey'
import { describeTrial, isComplete, type TrialDraft } from './trial-draft'
import { TrialOptions } from './trial-options'

interface SaveBarProps {
  draft: TrialDraft
  onDraftChange: (patch: Partial<TrialDraft>) => void
  justSaved: boolean
  canRepeat: boolean
  lastLabel: string | null
  onSave: () => void
  onSameAgain: () => void
  onRepeatStimulus: () => void
  disabled?: boolean
}

/**
 * Pinned to the bottom of the composer: optional latency/salient on the left,
 * Save on the right. Save is always visible and reads the trial back.
 */
export function SaveBar({
  draft,
  onDraftChange,
  justSaved,
  canRepeat,
  lastLabel,
  onSave,
  onSameAgain,
  onRepeatStimulus,
  disabled,
}: SaveBarProps) {
  const complete = isComplete(draft)
  const missing = [!draft.stimulus && 'stimulus', !draft.site && 'site', !draft.response && 'response'].filter(Boolean)

  return (
    <div className="sticky bottom-0 z-10 flex flex-col gap-3 rounded-b-xl border-t bg-card/95 px-5 py-3 backdrop-blur">
      <fieldset disabled={disabled}>
        <legend className="sr-only">Optional details</legend>
        <TrialOptions draft={draft} onChange={onDraftChange} />
      </fieldset>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="lg"
          className="h-10 min-w-72 justify-start px-4 text-sm"
          isDisabled={!complete || disabled}
          onPress={onSave}
          data-testid="save-trial"
        >
          {justSaved && <CheckIcon />}
          {justSaved ? 'Saved' : complete ? `Save: ${describeTrial(draft)}` : `Save trial (choose ${missing.join(', ')})`}
          {!justSaved && complete && <Kbd className="ml-auto bg-white/15 text-primary-foreground">Enter</Kbd>}
        </Button>
        <Button variant="outline" className="h-10" isDisabled={!canRepeat || disabled} onPress={onSameAgain}>
          <RepeatIcon /> Same again <Kbd>{MOD_LABEL}+Enter</Kbd>
          {lastLabel && <span className="sr-only">(logs another {lastLabel})</span>}
        </Button>
        <Button variant="ghost" className="h-10 text-muted-foreground" isDisabled={!canRepeat || disabled} onPress={onRepeatStimulus}>
          Repeat stimulus &amp; site
        </Button>
      </div>
    </div>
  )
}
