import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { cToF, VITAL_BY_KEY, type VitalKey } from '@/domain/vocab'
import type { Vitals } from '@/domain/schemas'

interface SoftWarningPanelProps {
  warnings: VitalKey[]
  vitals: Vitals
  tempUnit: 'C' | 'F'
  onAccept: () => void
  onCancel: () => void
}

/** Implausible (but possible) values need an explicit "Accept anyway". */
export function SoftWarningPanel({ warnings, vitals, tempUnit, onAccept, onCancel }: SoftWarningPanelProps) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => ref.current?.focus(), [])

  return (
    <div ref={ref} tabIndex={-1} role="alert" className="rounded-lg border-2 border-warning bg-warning-bg p-3 text-sm">
      <p className="font-semibold">Check these values</p>
      <ul className="mt-1 list-disc pl-5">
        {warnings.map((key) => {
          const def = VITAL_BY_KEY[key]
          const raw = vitals[key]
          const shown = key === 'tempC' && tempUnit === 'F' && raw !== null ? cToF(raw) : raw
          const unit = key === 'tempC' ? `°${tempUnit}` : def.unit
          const [lo, hi] = key === 'tempC' && tempUnit === 'F' ? def.soft.map(cToF) : def.soft
          return (
            <li key={key}>
              {def.label} {shown} {unit} is outside the usual range ({lo}–{hi} {unit}).
            </li>
          )
        })}
      </ul>
      <div className="mt-3 flex gap-2">
        <Button onPress={onAccept}>Accept anyway and save</Button>
        <Button variant="outline" onPress={onCancel}>
          Go back and correct
        </Button>
      </div>
    </div>
  )
}
