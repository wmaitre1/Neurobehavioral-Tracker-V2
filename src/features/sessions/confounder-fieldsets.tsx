import { Checkbox as AriaCheckbox, CheckboxGroup, Label } from 'react-aria-components'
import { CheckIcon } from 'lucide-react'
import { CONFOUNDER_GROUPS, confoundersInGroup } from '@/domain/vocab'
import { cn } from '@/lib/utils'

interface ConfounderFieldsetsProps {
  value: string[]
  onChange: (value: string[]) => void
}

/** Confounders as three labelled checkbox groups: State, Medical, Access limits. */
export function ConfounderFieldsets({ value, onChange }: ConfounderFieldsetsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {CONFOUNDER_GROUPS.map((group) => {
        const options = confoundersInGroup(group.id)
        const ids = new Set(options.map((o) => o.id))
        return (
          <CheckboxGroup
            key={group.id}
            value={value.filter((v) => ids.has(v))}
            onChange={(selected) => onChange([...value.filter((v) => !ids.has(v)), ...selected])}
            className="flex flex-col gap-1.5"
          >
            <Label className="text-sm font-semibold">{group.label}</Label>
            {options.map((option) => (
              <AriaCheckbox
                key={option.id}
                value={option.id}
                className="group flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-sm hover:bg-muted"
              >
                {({ isSelected }) => (
                  <>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input',
                        isSelected && 'border-primary bg-primary text-primary-foreground',
                      )}
                    >
                      {isSelected && <CheckIcon className="size-3.5" />}
                    </span>
                    {option.label}
                  </>
                )}
              </AriaCheckbox>
            ))}
          </CheckboxGroup>
        )
      })}
    </div>
  )
}
