import { useMemo } from 'react'
import { ComboBox, Label, Text } from 'react-aria-components'
import {
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from '@/components/ui/combobox'
import { COMMANDS, CUSTOM_COMMAND_ID, type CommandRequirement } from '@/domain/vocab'

const REQUIREMENT_LABEL: Record<CommandRequirement, string> = {
  vision: 'needs vision',
  motor: 'needs motor',
  oromotor: 'needs oral-motor',
}

interface CommandPickerProps {
  value: string | null
  onChange: (value: string | null) => void
  /** Command ids used recently in this session, most recent first. */
  recent: string[]
  /** Requirements limited by this session's confounders. */
  limited: Set<CommandRequirement>
}

/** Type-ahead command list (WAI-ARIA combobox). The selection stays after each result. */
export function CommandPicker({ value, onChange, recent, limited }: CommandPickerProps) {
  const hintFor = (requires: readonly CommandRequirement[]) => {
    const hit = requires.filter((r) => limited.has(r))
    return hit.length ? hit.map((r) => REQUIREMENT_LABEL[r]).join(', ') : null
  }
  const recentCommands = useMemo(() => recent.map((id) => COMMANDS.find((c) => c.id === id)).filter(Boolean), [recent])

  const renderItem = (id: string, label: string, hint: string | null, keyPrefix = '') => (
    <ComboboxItem key={keyPrefix + id} id={keyPrefix + id} textValue={label}>
      <span className={hint ? 'text-muted-foreground' : undefined}>{label}</span>
      {hint && <span className="ml-auto pr-4 text-xs text-warning">{hint}</span>}
    </ComboboxItem>
  )

  return (
    <ComboBox
      selectedKey={value}
      onSelectionChange={(key) => onChange(key === null ? null : String(key).replace(/^recent:/, ''))}
      menuTrigger="focus"
      className="flex max-w-md flex-col gap-1.5"
    >
      <Label className="text-sm font-semibold">Command</Label>
      <Text slot="description" className="text-xs text-muted-foreground">
        Type to search. The command stays selected so you can log several trials.
      </Text>
      <ComboboxInput placeholder="e.g. Squeeze my hand" className="h-9" />
      <ComboboxContent>
        <ComboboxList>
          {recentCommands.length > 0 && (
            <ComboboxGroup>
              <ComboboxLabel>Recent in this session</ComboboxLabel>
              {recentCommands.map((c) => renderItem(c!.id, c!.label, hintFor(c!.requires), 'recent:'))}
            </ComboboxGroup>
          )}
          <ComboboxGroup>
            <ComboboxLabel>All commands</ComboboxLabel>
            {COMMANDS.map((c) => renderItem(c.id, c.label, hintFor(c.requires)))}
            {renderItem(CUSTOM_COMMAND_ID, 'Custom…', null)}
          </ComboboxGroup>
        </ComboboxList>
        <ComboboxEmpty>No matching command. Choose “Custom…” to describe one.</ComboboxEmpty>
      </ComboboxContent>
    </ComboBox>
  )
}
