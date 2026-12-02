import { describe, expect, it } from 'vitest'
import { base } from '@/test/factories'
import { commandTallies, formatTally, rate, sessionMetrics } from './metrics'
import type { CommandTrial, Session, StimulusTrial } from './schemas'

const session = { ...base('s1'), patientId: 'p', clinician: '', discipline: 'OT', start: '2026-12-01T10:00:00.000Z', end: null, position: 'supine', eyeState: null, confounders: [], notes: '', status: 'open' } as Session

const stim = (response: string, responseClass: StimulusTrial['responseClass'], modality: StimulusTrial['modality'] = 'thermal') =>
  ({ ...base(), sessionId: 's1', patientId: 'p', t: '2026-12-01T10:00:00.000Z', stimulus: 'cold', modality, site: 'rue', response, responseClass, latency: null, salient: false, repeatIdx: 0 }) as StimulusTrial

const cmd = (result: CommandTrial['result'], command = 'squeeze_hand') =>
  ({ ...base(), sessionId: 's1', patientId: 'p', t: '2026-12-01T10:00:00.000Z', command, customText: null, result }) as CommandTrial

describe('metrics', () => {
  it('flags low n below 3 trials', () => {
    expect(rate(1, 2)).toMatchObject({ pct: 50, lowN: true })
    expect(rate(0, 0)).toMatchObject({ pct: null, lowN: true })
    expect(rate(2, 3)).toMatchObject({ pct: 67, lowN: false })
  })

  it('counts any non-"No response" as a response, per modality', () => {
    const m = sessionMetrics(session, [stim('no_response', 'none'), stim('withdrawal', 'reflexive'), stim('localization', 'localizing')], [])
    expect(m.responseRateOverall).toMatchObject({ numerator: 2, denominator: 3, pct: 67 })
    expect(m.responseRateByModality.thermal?.pct).toBe(67)
  })

  it('excludes equivocal from command-following % and reports it separately (V1 issue #11)', () => {
    const m = sessionMetrics(session, [], [cmd('correct'), cmd('incorrect'), cmd('equivocal'), cmd('correct')])
    expect(m.commandCorrect).toMatchObject({ numerator: 2, denominator: 3, pct: 67 })
    expect(m.commandEquivocal).toBe(1)
  })

  it('ignores deleted trials', () => {
    const deleted = { ...stim('withdrawal', 'reflexive'), deletedAt: '2026-12-01T10:01:00.000Z' }
    expect(sessionMetrics(session, [deleted], []).stimulusTotal).toBe(0)
  })

  it('formats tallies as "2/3 correct · 1 equivocal"', () => {
    const [t] = commandTallies([cmd('correct'), cmd('correct'), cmd('no_response'), cmd('equivocal')])
    expect(formatTally(t)).toBe('2/3 correct · 1 equivocal')
  })
})
