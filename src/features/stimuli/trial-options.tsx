import { Checkbox as AriaCheckbox } from 'react-aria-components'
import { CheckIcon } from 'lucide-react'
import { ChoiceGroup } from '@/components/choice-group'
import { LATENCIES } from '@/domain/vocab'
import { cn } from '@/lib/utils'
import type { TrialDraft } from './trial-draft'

interface TrialOptionsProps {
  draft: TrialDraft
  onChange: (patch: Partial<TrialDraft>) => void
}

/** Optional latency and familiar/salient flag, on one line. */
export function TrialOptions({ draft, onChange }: TrialOptionsProps) {
  const noResponse = draft.response === 'no_response'
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
      {!noResponse && (
        <ChoiceGroup
          label="Latency"
          labelPosition="inline"
          options={LATENCIES.map((l) => ({ id: l.id, label: l.label }))}
          value={draft.latency}
          onChange={(latency) => onChange({ latency })}
          quickKeys
          data-testid="latency-group"
        />
      )}
      <AriaCheckbox
        isSelected={draft.salient}
        onChange={(salient) => onChange({ salient })}
        className="group flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-sm hover:bg-muted"
      >
        {({ isSelected }) => (
          <>
            <span
              aria-hidden="true"
              className={cn(
                'grid size-4 place-items-center rounded-[4px] border-[1.5px] border-input transition-colors',
                isSelected && 'border-primary bg-primary text-primary-foreground',
              )}
            >
              {isSelected && <CheckIcon className="size-3" strokeWidth={3} />}
            </span>
            Familiar / salient stimulus
          </>
        )}
      </AriaCheckbox>
    </div>
  )
}
