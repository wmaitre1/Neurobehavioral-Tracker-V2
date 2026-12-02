import type { Rate } from '@/domain/metrics'

/** "67% (8/12)", with "· low n" when based on fewer than 3 trials. */
export function formatRate(rate: Rate | undefined): string {
  if (!rate || rate.pct === null) return '—'
  return `${rate.pct}% (${rate.numerator}/${rate.denominator})${rate.lowN ? ' · low n' : ''}`
}
