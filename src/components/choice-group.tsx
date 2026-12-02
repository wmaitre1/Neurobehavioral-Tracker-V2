import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Label, Radio, RadioGroup, Text } from 'react-aria-components'
import { cn } from '@/lib/utils'
import { usePrefs } from '@/lib/prefs'

export interface ChoiceOption {
  id: string
  label: string
  definition?: string
  /** Shown after the label, e.g. "needs vision". */
  hint?: string
  /** De-emphasised but still selectable (e.g. limited by an access limit). */
  flagged?: boolean
}

export interface ChoiceSection {
  id: string
  label: string
  options: ChoiceOption[]
}

interface ChoiceGroupProps {
  label: ReactNode
  /** Hide the visible label (it stays available to screen readers). */
  hideLabel?: boolean
  /** top: label above (forms). side: label in a left column (entry bands). inline: label and options on one line. */
  labelPosition?: 'top' | 'side' | 'inline'
  description?: ReactNode
  /** Either flat options or labelled sections. */
  options?: ChoiceOption[]
  sections?: ChoiceSection[]
  value: string | null
  onChange: (value: string | null) => void
  /** Digits 1–9 pick the nth option and letters jump by first letter, only while focus is inside. */
  quickKeys?: boolean
  /** Shown instead of options when the list is empty. */
  emptyMessage?: string
  /** Show the definition of the focused/selected option below the group. */
  showDefinitions?: boolean
  /** Reports the hovered, focused or selected option, so a definition can be shown elsewhere. */
  onHighlightChange?: (id: string | null) => void
  className?: string
  isRequired?: boolean
  'data-testid'?: string
}

/**
 * A radio group rendered as plain text options with a radio dot — no pills.
 * Sections render as rows: a category label on the left, its options inline.
 * One Tab stop; arrow keys move between options (WAI-ARIA radio pattern via React Aria).
 * Optional quick keys are scoped to the focused group so they never fire elsewhere (WCAG 2.1.4).
 */
export function ChoiceGroup({
  label,
  hideLabel = false,
  labelPosition = 'top',
  description,
  options,
  sections,
  value,
  onChange,
  quickKeys = false,
  emptyMessage,
  showDefinitions = false,
  onHighlightChange,
  className,
  isRequired,
  ...rest
}: ChoiceGroupProps) {
  const prefs = usePrefs()
  const containerRef = useRef<HTMLDivElement>(null)
  const idPrefix = useId()
  const [hovered, setHovered] = useState<string | null>(null)
  const [focused, setFocused] = useState<string | null>(null)

  const groups: ChoiceSection[] = useMemo(
    () => sections ?? [{ id: 'all', label: '', options: options ?? [] }],
    [sections, options],
  )
  const hasSectionLabels = groups.some((g) => g.label)
  const flat = useMemo(() => groups.flatMap((g) => g.options), [groups])
  const byId = useMemo(() => new Map(flat.map((o) => [o.id, o])), [flat])
  /** 1-based position of each option across all sections, for the digit shortcuts. */
  const position = useMemo(() => new Map(flat.map((o, i) => [o.id, i + 1])), [flat])

  const focusOption = (id: string) => {
    containerRef.current?.querySelector<HTMLInputElement>(`input[value="${CSS.escape(id)}"]`)?.focus()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!quickKeys || !prefs.shortcutsEnabled) return
    if (event.ctrlKey || event.metaKey || event.altKey) return
    if (/^[1-9]$/.test(event.key)) {
      const option = flat[Number(event.key) - 1]
      if (option) {
        event.preventDefault()
        onChange(option.id)
        focusOption(option.id)
      }
      return
    }
    if (/^[a-z]$/i.test(event.key)) {
      const letter = event.key.toLowerCase()
      const start = Math.max(0, flat.findIndex((o) => o.id === value) + 1)
      const ordered = [...flat.slice(start), ...flat.slice(0, start)]
      const match = ordered.find((o) => o.label.toLowerCase().startsWith(letter))
      if (match) {
        event.preventDefault()
        onChange(match.id)
        focusOption(match.id)
      }
    }
  }

  const definitionId = hovered ?? focused ?? value
  const definition = definitionId ? byId.get(definitionId)?.definition : undefined

  useEffect(() => {
    onHighlightChange?.(definitionId ?? null)
  }, [definitionId, onHighlightChange])

  const renderOption = (option: ChoiceOption) => {
    const index = position.get(option.id) ?? 0
    const shortcut = quickKeys && prefs.shortcutsEnabled && index <= 9 ? index : null
    const defId = option.definition ? `${idPrefix}-${option.id}-def` : undefined
    return (
      <Radio
        key={option.id}
        value={option.id}
        aria-describedby={defId}
        onHoverStart={() => setHovered(option.id)}
        onHoverEnd={() => setHovered((h) => (h === option.id ? null : h))}
        onFocus={() => setFocused(option.id)}
        onBlur={() => setFocused((f) => (f === option.id ? null : f))}
        className={({ isSelected }) =>
          cn(
            'group/opt relative inline-flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-sm select-none',
            'transition-colors duration-150 hover:bg-muted motion-reduce:transition-none',
            isSelected ? 'font-medium text-foreground' : option.flagged ? 'text-muted-foreground' : 'text-foreground/85',
          )
        }
      >
        {({ isSelected }) => (
          <>
            <span
              aria-hidden="true"
              className={cn(
                'grid size-4 shrink-0 place-items-center rounded-full border-[1.5px] transition-colors duration-150',
                isSelected ? 'border-primary' : 'border-input group-hover/opt:border-foreground/50',
              )}
            >
              <span
                className={cn(
                  'size-2 rounded-full bg-primary transition-transform duration-150 motion-reduce:transition-none',
                  isSelected ? 'scale-100' : 'scale-0',
                )}
              />
            </span>
            <span>{option.label}</span>
            {option.hint && <span className="text-xs text-warning">({option.hint})</span>}
            {shortcut !== null && (
              <span className="font-mono text-[0.65rem] text-muted-foreground tabular-nums" aria-hidden="true">
                {shortcut}
              </span>
            )}
          </>
        )}
      </Radio>
    )
  }

  const side = labelPosition === 'side'
  const inline = labelPosition === 'inline'
  const body = side ? 'sm:col-start-2' : undefined

  return (
    <RadioGroup
      value={value}
      onChange={(v) => onChange(v)}
      isRequired={isRequired}
      className={cn(
        'min-w-0',
        side && 'grid gap-x-6 gap-y-1 sm:grid-cols-[7rem_1fr]',
        inline && 'flex flex-wrap items-center gap-x-3 gap-y-1',
        !side && !inline && 'flex flex-col gap-1.5',
        className,
      )}
      data-testid={rest['data-testid']}
    >
      <Label
        className={cn(
          'text-sm font-semibold text-foreground',
          side && 'pt-1 sm:row-span-4',
          inline && 'font-medium text-muted-foreground',
          hideLabel && 'sr-only',
        )}
      >
        {label}
      </Label>
      {description && <Text slot="description" className={cn('text-xs text-muted-foreground', body)}>{description}</Text>}
      <div ref={containerRef} onKeyDown={onKeyDown} className={cn('flex flex-col', body)}>
        {flat.length === 0 && emptyMessage && <p className="py-1 text-sm text-muted-foreground">{emptyMessage}</p>}
        {hasSectionLabels
          ? groups.map((group) =>
              group.options.length === 0 ? null : (
                <div
                  key={group.id}
                  className="grid grid-cols-1 items-baseline gap-x-3 border-t border-dashed border-border py-0.5 first:border-t-0 sm:grid-cols-[7.5rem_1fr]"
                >
                  <span className="pt-1 text-xs font-medium text-muted-foreground" aria-hidden="true">
                    {group.label}
                  </span>
                  <div className="-ml-1.5 flex flex-wrap gap-x-2">{group.options.map(renderOption)}</div>
                </div>
              ),
            )
          : <div className="-ml-1.5 flex flex-wrap gap-x-2">{flat.map(renderOption)}</div>}
      </div>
      {/* Definitions live outside the labels so they're read as descriptions, not as part of each option's name. */}
      <div hidden>
        {flat
          .filter((o) => o.definition)
          .map((o) => (
            <span key={o.id} id={`${idPrefix}-${o.id}-def`}>
              {o.definition}
            </span>
          ))}
      </div>
      {showDefinitions && (
        <p className={cn('min-h-8 border-t border-dashed pt-1.5 text-xs text-muted-foreground', body)} aria-hidden="true">
          {definition ? (
            <>
              <span className="font-medium text-foreground">{byId.get(definitionId!)?.label}: </span>
              {definition}
            </>
          ) : (
            'Hover over or focus a response to see its definition.'
          )}
        </p>
      )}
    </RadioGroup>
  )
}
