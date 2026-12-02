import { indexById, type Option } from './types'

export const MODALITIES = [
  { id: 'tactile', label: 'Tactile' },
  { id: 'proprioceptive', label: 'Proprioceptive' },
  { id: 'nociceptive', label: 'Nociceptive' },
  { id: 'thermal', label: 'Thermal' },
  { id: 'auditory', label: 'Auditory' },
  { id: 'visual', label: 'Visual' },
  { id: 'olfactory', label: 'Olfactory' },
] as const satisfies readonly Option[]

export type ModalityId = (typeof MODALITIES)[number]['id']

export interface Stimulus extends Option {
  modality: ModalityId
}

/** The 18 stimuli carried over from V1, now tagged with a modality. */
export const STIMULI = [
  { id: 'light_touch', label: 'Light touch', modality: 'tactile' },
  { id: 'deep_pressure', label: 'Deep pressure', modality: 'tactile' },
  { id: 'texture', label: 'Texture', modality: 'tactile' },
  { id: 'proprioceptive', label: 'Proprioceptive / kinesthetic', modality: 'proprioceptive' },
  { id: 'noxious', label: 'Noxious', modality: 'nociceptive' },
  { id: 'cold', label: 'Cold', modality: 'thermal' },
  { id: 'warm', label: 'Warm', modality: 'thermal' },
  { id: 'voice', label: 'Voice', modality: 'auditory' },
  { id: 'patient_name', label: 'Patient name', modality: 'auditory' },
  { id: 'familiar_voice', label: 'Familiar voice', modality: 'auditory' },
  { id: 'music', label: 'Music', modality: 'auditory' },
  { id: 'non_language_sound', label: 'Non-language sound', modality: 'auditory' },
  { id: 'face_person', label: 'Face / person', modality: 'visual' },
  { id: 'mirror', label: 'Mirror', modality: 'visual' },
  { id: 'object', label: 'Object', modality: 'visual' },
  { id: 'photograph', label: 'Photograph', modality: 'visual' },
  { id: 'moving_target', label: 'Moving target', modality: 'visual' },
  { id: 'olfactory', label: 'Olfactory', modality: 'olfactory' },
] as const satisfies readonly Stimulus[]

export type StimulusId = (typeof STIMULI)[number]['id']

export const STIMULUS_BY_ID = indexById<Stimulus>(STIMULI)
export const MODALITY_BY_ID = indexById<Option>(MODALITIES)

export const LATENCIES = [
  { id: 'immediate', label: 'Immediate' },
  { id: 'delayed', label: 'Delayed' },
  { id: 'markedly_delayed', label: 'Markedly delayed' },
] as const satisfies readonly Option[]

export type LatencyId = (typeof LATENCIES)[number]['id']
export const LATENCY_BY_ID = indexById<Option>(LATENCIES)
