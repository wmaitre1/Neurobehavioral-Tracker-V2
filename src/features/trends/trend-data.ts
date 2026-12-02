import type { Rate, SessionMetrics } from '@/domain/metrics'
import type { CrsrEntry } from '@/domain/schemas'
import { MODALITIES, type ModalityId } from '@/domain/vocab'
import { formatShortDate } from '@/lib/format'

/** One row per session, oldest first, keyed S1, S2, … so every chart shares the same x-axis. */
export interface SessionRow {
  key: string
  sessionId: string
  date: string
  dateLabel: string
  eyeState: string | null
  confounders: string[]
  overall: number | null
  overallRate: Rate
  commandPct: number | null
  commandRate: Rate
  equivocal: number
  commandTotal: number
  modality: Partial<Record<ModalityId, number | null>>
  modalityRate: Partial<Record<ModalityId, Rate>>
}

export function buildSessionRows(timeline: SessionMetrics[]): SessionRow[] {
  return timeline.map((m, i) => {
    const modality: SessionRow['modality'] = {}
    for (const mod of MODALITIES) modality[mod.id] = m.responseRateByModality[mod.id]?.pct ?? null
    return {
      key: `S${i + 1}`,
      sessionId: m.sessionId,
      date: m.start,
      dateLabel: formatShortDate(m.start),
      eyeState: m.eyeState,
      confounders: m.confounders,
      overall: m.responseRateOverall.pct,
      overallRate: m.responseRateOverall,
      commandPct: m.commandCorrect.pct,
      commandRate: m.commandCorrect,
      equivocal: m.commandEquivocal,
      commandTotal: m.commandTotal,
      modality,
      modalityRate: m.responseRateByModality,
    }
  })
}

/** Modalities that have at least one trial for this patient, in fixed palette order. */
export function modalitiesPresent(rows: SessionRow[]): ModalityId[] {
  return MODALITIES.map((m) => m.id).filter((id) => rows.some((r) => r.modalityRate[id]))
}

/** Flattens rows for Recharts (it needs top-level keys per series). */
export function toChartData(rows: SessionRow[]) {
  return rows.map((r) => ({ ...r, ...Object.fromEntries(Object.entries(r.modality).map(([k, v]) => [`m_${k}`, v])) }))
}

export interface CrsrRow {
  id: string
  date: string
  dateLabel: string
  values: CrsrEntry
}

export function buildCrsrRows(entries: CrsrEntry[]): CrsrRow[] {
  return entries.map((e) => ({ id: e.id, date: e.administeredAt, dateLabel: formatShortDate(e.administeredAt), values: e }))
}

export const MODALITY_COLOR_VAR: Record<ModalityId, string> = {
  tactile: 'var(--modality-tactile)',
  proprioceptive: 'var(--modality-proprioceptive)',
  nociceptive: 'var(--modality-nociceptive)',
  thermal: 'var(--modality-thermal)',
  auditory: 'var(--modality-auditory)',
  visual: 'var(--modality-visual)',
  olfactory: 'var(--modality-olfactory)',
}
