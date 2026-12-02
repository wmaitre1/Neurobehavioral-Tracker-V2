import { useMemo } from 'react'
import { ChoiceGroup, type ChoiceSection } from '@/components/choice-group'
import { RESPONSE_GROUPS, responsesInGroup } from '@/domain/vocab'

interface ResponsePickerProps {
  value: string | null
  onChange: (value: string | null) => void
  labelPosition?: 'top' | 'side'
}

/** Step 3: one row per response domain, with the hovered/focused/selected definition underneath. */
export function ResponsePicker({ value, onChange, labelPosition = 'side' }: ResponsePickerProps) {
  const sections: ChoiceSection[] = useMemo(
    () =>
      RESPONSE_GROUPS.map((g) => ({
        id: g.id,
        label: g.id === 'none' ? 'None' : g.label,
        options: responsesInGroup(g.id).map((r) => ({ id: r.id, label: r.label, definition: r.definition })),
      })),
    [],
  )
  return (
    <ChoiceGroup
      label="3 · Response"
      labelPosition={labelPosition}
      sections={sections}
      value={value}
      onChange={onChange}
      quickKeys
      showDefinitions
      isRequired
      data-testid="response-group"
    />
  )
}
