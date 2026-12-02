export type CrsrSubscaleKey = 'auditory' | 'visual' | 'motor' | 'oromotor' | 'communication' | 'arousal'

export interface CrsrSubscale {
  key: CrsrSubscaleKey
  label: string
  max: number
  /** Shown on trend panels where test–retest reliability is weaker. */
  caution?: string
}

const RELIABILITY_CAUTION = 'Lower test–retest reliability reported for this subscale. Interpret changes with caution.'

export const CRSR_SUBSCALES: readonly CrsrSubscale[] = [
  { key: 'auditory', label: 'Auditory', max: 4 },
  { key: 'visual', label: 'Visual', max: 5, caution: RELIABILITY_CAUTION },
  { key: 'motor', label: 'Motor', max: 6 },
  { key: 'oromotor', label: 'Oromotor / verbal', max: 3, caution: RELIABILITY_CAUTION },
  { key: 'communication', label: 'Communication', max: 2 },
  { key: 'arousal', label: 'Arousal', max: 3 },
]

export const CRSR_TOTAL_MAX = CRSR_SUBSCALES.reduce((sum, s) => sum + s.max, 0)

export type CrsrScores = Record<CrsrSubscaleKey, number | null>

/** Total is only defined when every subscale has a score. */
export function crsrTotal(scores: CrsrScores): number | null {
  let total = 0
  for (const subscale of CRSR_SUBSCALES) {
    const value = scores[subscale.key]
    if (value === null || value === undefined) return null
    total += value
  }
  return total
}
