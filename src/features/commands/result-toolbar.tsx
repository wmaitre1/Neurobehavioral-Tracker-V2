import type { KeyboardEvent } from 'react'
import { Toolbar } from 'react-aria-components'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { COMMAND_RESULTS, type CommandResultId } from '@/domain/vocab'
import { usePrefs } from '@/lib/prefs'
import { cn } from '@/lib/utils'

/**
 * All four results share one neutral style (dark text on white, 17:1) so none is visually
 * favoured while recording. A small marker gives each a quick visual anchor; the label carries meaning.
 */
const MARKER: Record<CommandResultId, string> = {
  correct: 'bg-highlight',
  incorrect: 'bg-foreground/70',
  no_response: 'border border-foreground/60 bg-transparent',
  equivocal: 'bg-warning',
}

interface ResultToolbarProps {
  onResult: (result: CommandResultId) => void
  isDisabled: boolean
}

/** One Tab stop; arrow keys move between results. C / I / N / E work while focus is here. */
export function ResultToolbar({ onResult, isDisabled }: ResultToolbarProps) {
  const { shortcutsEnabled } = usePrefs()

  const onKeyDown = (event: KeyboardEvent) => {
    if (!shortcutsEnabled || isDisabled || event.ctrlKey || event.metaKey || event.altKey) return
    const match = COMMAND_RESULTS.find((r) => r.key === event.key.toLowerCase())
    if (match) {
      event.preventDefault()
      onResult(match.id)
    }
  }

  return (
    <div className="flex flex-col gap-1.5" onKeyDown={onKeyDown}>
      <span id="result-toolbar-label" className="text-sm font-semibold">
        Result
      </span>
      <Toolbar aria-labelledby="result-toolbar-label" className="flex flex-wrap gap-2" data-testid="result-toolbar">
        {COMMAND_RESULTS.map((r) => (
          <Button
            key={r.id}
            variant="outline"
            isDisabled={isDisabled}
            onPress={() => onResult(r.id)}
            className="h-10 justify-start gap-2 bg-card px-3.5 text-sm font-medium text-foreground"
          >
            <span className={cn('size-2.5 shrink-0 rounded-full', MARKER[r.id])} aria-hidden="true" />
            {r.label}
            {shortcutsEnabled && <Kbd className="ml-1 uppercase">{r.key}</Kbd>}
          </Button>
        ))}
      </Toolbar>
    </div>
  )
}
