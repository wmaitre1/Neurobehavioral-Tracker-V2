import { z } from 'zod'
import {
  isValidSiteForStimulus,
  LATENCIES,
  MODALITIES,
  RESPONSE_BY_ID,
  RESPONSES,
  SITES,
  STIMULI,
  STIMULUS_BY_ID,
} from '../vocab'
import { baseRecord, enumOf, isoDateTime } from './common'

export const stimulusTrialSchema = baseRecord
  .extend({
    sessionId: z.string().min(1),
    patientId: z.string().min(1),
    t: isoDateTime,
    stimulus: enumOf(STIMULI),
    /** Derived from stimulus at write time. */
    modality: enumOf(MODALITIES),
    site: enumOf(SITES),
    response: enumOf(RESPONSES),
    /** Derived from response at write time. */
    responseClass: z.enum(['none', 'reflexive', 'localizing', 'other']),
    latency: enumOf(LATENCIES).nullable(),
    salient: z.boolean(),
    /** 0 for a first presentation, 1+ for "Same again" repeats. */
    repeatIdx: z.number().int().min(0),
  })
  .superRefine((trial, ctx) => {
    if (!isValidSiteForStimulus(trial.stimulus, trial.site)) {
      ctx.addIssue({ code: 'custom', path: ['site'], message: 'This site is not valid for the chosen stimulus' })
    }
    if (STIMULUS_BY_ID[trial.stimulus]?.modality !== trial.modality) {
      ctx.addIssue({ code: 'custom', path: ['modality'], message: 'Modality does not match the stimulus' })
    }
    if (RESPONSE_BY_ID[trial.response]?.responseClass !== trial.responseClass) {
      ctx.addIssue({ code: 'custom', path: ['responseClass'], message: 'Response class does not match the response' })
    }
  })

export type StimulusTrial = z.infer<typeof stimulusTrialSchema>
