import { useMemo } from 'react'
import { ChoiceGroup, type ChoiceSection } from '@/components/choice-group'
import { MODALITIES, STIMULI } from '@/domain/vocab'

interface PickerProps {
  value: string | null
  onChange: (value: string | null) => void
  /** Label beside the rows (composer) or above them (edit dialog). */
  labelPosition?: 'top' | 'side'
}

/** Step 1: one row per modality, stimuli inline. */
export function StimulusPicker({ value, onChange, labelPosition = 'side' }: PickerProps) {
  const sections: ChoiceSection[] = useMemo(
    () =>
      MODALITIES.map((m) => ({
        id: m.id,
        label: m.label,
        options: STIMULI.filter((s) => s.modality === m.id).map((s) => ({ id: s.id, label: s.label })),
      })),
    [],
  )
  return (
    <ChoiceGroup
      label="1 · Stimulus"
      labelPosition={labelPosition}
      sections={sections}
      value={value}
      onChange={onChange}
      quickKeys
      isRequired
      data-testid="stimulus-group"
    />
  )
}
