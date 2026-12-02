import { useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { FormField } from '@/components/form-field'
import { Section } from '@/components/section'
import { Input } from '@/components/ui/input'
import { useCommandTrials } from '@/db/queries'
import { softDeleteRecord } from '@/db/repo'
import { CUSTOM_TEXT_MAX } from '@/domain/schemas'
import { COMMAND_BY_ID, CUSTOM_COMMAND_ID, limitedRequirements, type CommandResultId } from '@/domain/vocab'
import { useHotkey } from '@/hooks/use-hotkey'
import { ClosedSessionNotice } from '@/features/sessions/closed-session-notice'
import { useSessionContext } from '@/features/sessions/session-context'
import { describeCommandTrial, saveCommandTrial } from './command-actions'
import { CommandLog } from './command-log'
import { CommandPicker } from './command-picker'
import { CommandTallies } from './command-tallies'
import { ResultToolbar } from './result-toolbar'

/** The command in use per session, so switching tabs and back keeps it (in memory only). */
const lastCommandBySession = new Map<string, { command: string | null; customText: string }>()

export function CommandsPanel() {
  const { session, isOpen } = useSessionContext()
  const trials = useCommandTrials(session.id) ?? []
  const remembered = lastCommandBySession.get(session.id)
  const [command, setCommandState] = useState<string | null>(remembered?.command ?? null)
  const [customText, setCustomTextState] = useState(remembered?.customText ?? '')
  const [announcement, setAnnouncement] = useState('')
  const justPicked = useRef(false)

  const setCommand = (value: string | null) => {
    justPicked.current = value !== null
    setCommandState(value)
    lastCommandBySession.set(session.id, { command: value, customText })
  }
  const setCustomText = (value: string) => {
    setCustomTextState(value)
    lastCommandBySession.set(session.id, { command, customText: value })
  }

  // Flow: after choosing a command, move focus to where the next action happens.
  useEffect(() => {
    if (!justPicked.current || !command) return
    justPicked.current = false
    requestAnimationFrame(() => {
      if (command === CUSTOM_COMMAND_ID) document.getElementById('custom-command-text')?.focus()
      else document.querySelector<HTMLButtonElement>('[data-testid="result-toolbar"] button:not(:disabled)')?.focus()
    })
  }, [command])

  const limited = useMemo(() => limitedRequirements(session.confounders), [session.confounders])
  const recent = useMemo(
    () => [...new Set(trials.map((t) => t.command).filter((c) => c !== CUSTOM_COMMAND_ID))].slice(0, 5),
    [trials],
  )
  const isCustom = command === CUSTOM_COMMAND_ID
  const ready = isOpen && command !== null && (!isCustom || customText.trim().length > 0)
  const limitedHit = command ? (COMMAND_BY_ID[command]?.requires ?? []).filter((r) => limited.has(r)) : []

  const record = async (result: CommandResultId) => {
    if (!ready || !command) return
    try {
      const trial = await saveCommandTrial(session, command, customText, result)
      setAnnouncement(`Saved: ${describeCommandTrial(trial)}`)
    } catch (error) {
      toast.error(`Not saved: ${(error as Error).message}`)
    }
  }

  useHotkey(
    'z',
    async () => {
      const last = trials[0]
      if (!last) return
      await softDeleteRecord('commandTrials', last.id)
      toast('Last command trial undone')
    },
    { mod: true, enabled: isOpen && trials.length > 0 },
  )

  return (
    <div className="flex flex-col gap-4">
      {!isOpen && <ClosedSessionNotice />}
      <div className="grid gap-4 xl:grid-cols-[1fr_20rem]">
        <Section title="Command following">
          <fieldset disabled={!isOpen} className="flex flex-col gap-4">
            <legend className="sr-only">New command trial</legend>
            <CommandPicker value={command} onChange={setCommand} recent={recent} limited={limited} />
            {isCustom && (
              <FormField
                id="custom-command-text"
                label="Custom command"
                hint={`Describe the command (max ${CUSTOM_TEXT_MAX} characters). No identifiers.`}
                className="max-w-md"
              >
                <Input maxLength={CUSTOM_TEXT_MAX} value={customText} onChange={(e) => setCustomText(e.target.value)} />
              </FormField>
            )}
            {limitedHit.length > 0 && (
              <p role="note" className="max-w-md rounded-md bg-warning-bg px-3 py-2 text-xs">
                This command depends on {limitedHit.join(' and ')} ability, which this session lists as limited. Consider
                another command, or note the limitation when interpreting results.
              </p>
            )}
            <ResultToolbar onResult={(r) => void record(r)} isDisabled={!ready} />
          </fieldset>
        </Section>
        <Section title="Results by command" description="Equivocal is shown separately and not counted as incorrect.">
          <CommandTallies trials={trials} />
          {trials.length === 0 && <p className="text-sm text-muted-foreground">No results yet.</p>}
        </Section>
      </div>
      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>
      <Section title={`This session (${trials.length})`}>
        <CommandLog trials={trials} editable={isOpen} />
      </Section>
    </div>
  )
}
