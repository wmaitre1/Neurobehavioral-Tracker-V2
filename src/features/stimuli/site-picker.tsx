import { useMemo } from 'react'
import { ChoiceGroup } from '@/components/choice-group'
import { sitesForStimulus } from '@/domain/vocab'

interface SitePickerProps {
  stimulus: string | null
  value: string | null
  onChange: (value: string | null) => void
  labelPosition?: 'top' | 'side'
}

/** Step 2: only the sites that are valid for the chosen stimulus, on one line. */
export function SitePicker({ stimulus, value, onChange, labelPosition = 'side' }: SitePickerProps) {
  const options = useMemo(() => sitesForStimulus(stimulus).map((s) => ({ id: s.id, label: s.label })), [stimulus])
  return (
    <ChoiceGroup
      label="2 · Site"
      labelPosition={labelPosition}
      options={options}
      value={value}
      onChange={onChange}
      emptyMessage="Choose a stimulus first. Only sites that fit it are shown."
      quickKeys
      isRequired
      data-testid="site-group"
    />
  )
}
