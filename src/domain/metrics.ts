import { MODALITIES, type ModalityId } from './vocab'
import type { CommandTrial, CrsrEntry, Session, StimulusTrial } from './schemas'

/** Points with fewer trials than this are drawn hollow and labelled. */
export const LOW_N_THRESHOLD = 3

export interface Rate {
  numerator: number
  denominator: number
  /** 0–100, or null when there were no trials. */
  pct: number | null
  lowN: boolean
}

export function rate(numerator: number, denominator: number): Rate {
  return {
    numerator,
    denominator,
    pct: denominator === 0 ? null : Math.round((numerator / denominator) * 100),
    lowN: denominator < LOW_N_THRESHOLD,
  }
}

export interface SessionMetrics {
  sessionId: string
  start: string
  confounders: string[]
  eyeState: string | null
  stimulusTotal: number
  /** Any observed response (not "No response"), by modality. */
  responseRateByModality: Partial<Record<ModalityId, Rate>>
  responseRateOverall: Rate
  /** Correct / (correct + incorrect + no response). Equivocal is reported separately. */
  commandCorrect: Rate
  commandEquivocal: number
  commandTotal: number
}

/**
 * Definitions (also in the data dictionary):
 * - Response rate = trials whose response is not "No response" ÷ all trials of that modality.
 * - Command-following % = Correct ÷ (Correct + Incorrect + No response). Equivocal trials are
 *   excluded from the denominator and shown as their own count.
 */
export function sessionMetrics(
  session: Session,
  stimulusTrials: readonly StimulusTrial[],
  commandTrials: readonly CommandTrial[],
): SessionMetrics {
  const stim = stimulusTrials.filter((t) => t.sessionId === session.id && !t.deletedAt)
  const cmds = commandTrials.filter((t) => t.sessionId === session.id && !t.deletedAt)

  const byModality: Partial<Record<ModalityId, Rate>> = {}
  for (const modality of MODALITIES) {
    const trials = stim.filter((t) => t.modality === modality.id)
    if (trials.length === 0) continue
    byModality[modality.id] = rate(trials.filter((t) => t.responseClass !== 'none').length, trials.length)
  }

  const scored = cmds.filter((t) => t.result !== 'equivocal')
  return {
    sessionId: session.id,
    start: session.start,
    confounders: session.confounders,
    eyeState: session.eyeState,
    stimulusTotal: stim.length,
    responseRateByModality: byModality,
    responseRateOverall: rate(stim.filter((t) => t.responseClass !== 'none').length, stim.length),
    commandCorrect: rate(scored.filter((t) => t.result === 'correct').length, scored.length),
    commandEquivocal: cmds.length - scored.length,
    commandTotal: cmds.length,
  }
}

/** Metrics for every non-deleted session of a patient, oldest first. */
export function patientTimeline(
  sessions: readonly Session[],
  stimulusTrials: readonly StimulusTrial[],
  commandTrials: readonly CommandTrial[],
): SessionMetrics[] {
  return [...sessions]
    .filter((s) => !s.deletedAt)
    .sort((a, b) => a.start.localeCompare(b.start))
    .map((s) => sessionMetrics(s, stimulusTrials, commandTrials))
}

export interface CommandTally {
  command: string
  customText: string | null
  correct: number
  incorrect: number
  noResponse: number
  equivocal: number
}

/** Per-command counts for one session, in first-used order. */
export function commandTallies(trials: readonly CommandTrial[]): CommandTally[] {
  const tallies = new Map<string, CommandTally>()
  for (const trial of [...trials].sort((a, b) => a.t.localeCompare(b.t))) {
    if (trial.deletedAt) continue
    const key = `${trial.command}::${trial.customText ?? ''}`
    const tally =
      tallies.get(key) ??
      { command: trial.command, customText: trial.customText, correct: 0, incorrect: 0, noResponse: 0, equivocal: 0 }
    if (trial.result === 'correct') tally.correct++
    else if (trial.result === 'incorrect') tally.incorrect++
    else if (trial.result === 'no_response') tally.noResponse++
    else tally.equivocal++
    tallies.set(key, tally)
  }
  return [...tallies.values()]
}

/** "2/3 correct · 1 equivocal" */
export function formatTally(tally: CommandTally): string {
  const scored = tally.correct + tally.incorrect + tally.noResponse
  const parts = [`${tally.correct}/${scored} correct`]
  if (tally.equivocal > 0) parts.push(`${tally.equivocal} equivocal`)
  return parts.join(' · ')
}

/** CRS-R entries sorted oldest first, excluding deleted ones. */
export function crsrTimeline(entries: readonly CrsrEntry[]): CrsrEntry[] {
  return entries.filter((e) => !e.deletedAt).sort((a, b) => a.administeredAt.localeCompare(b.administeredAt))
}

/** Seconds between the first and tenth trial of a session, if there are ten. */
export function tenTrialBlockSeconds(trials: readonly StimulusTrial[]): number | null {
  const sorted = trials.filter((t) => !t.deletedAt).sort((a, b) => a.t.localeCompare(b.t))
  if (sorted.length < 10) return null
  return Math.round((Date.parse(sorted[9].t) - Date.parse(sorted[0].t)) / 1000)
}
