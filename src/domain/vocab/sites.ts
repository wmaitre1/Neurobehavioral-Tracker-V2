import { indexById, type Option } from './types'
import { STIMULUS_BY_ID, type ModalityId } from './stimuli'

export type SiteKind = 'body' | 'auditory' | 'visual' | 'olfactory'

export interface Site extends Option {
  kind: SiteKind
  /** True for limb sites, used to narrow proprioceptive input. */
  limb?: boolean
}

export const SITES = [
  { id: 'r_face', label: 'R face', kind: 'body' },
  { id: 'l_face', label: 'L face', kind: 'body' },
  { id: 'rue', label: 'RUE', kind: 'body', limb: true },
  { id: 'lue', label: 'LUE', kind: 'body', limb: true },
  { id: 'r_trunk', label: 'R trunk', kind: 'body' },
  { id: 'l_trunk', label: 'L trunk', kind: 'body' },
  { id: 'rle', label: 'RLE', kind: 'body', limb: true },
  { id: 'lle', label: 'LLE', kind: 'body', limb: true },
  { id: 'midline_trunk', label: 'Midline trunk', kind: 'body' },
  { id: 'r_ear', label: 'R ear', kind: 'auditory' },
  { id: 'l_ear', label: 'L ear', kind: 'auditory' },
  { id: 'bilateral_auditory', label: 'Bilateral / midline auditory', kind: 'auditory' },
  { id: 'vf_midline', label: 'Midline visual field', kind: 'visual' },
  { id: 'vf_left', label: 'L visual field', kind: 'visual' },
  { id: 'vf_right', label: 'R visual field', kind: 'visual' },
  { id: 'nares', label: 'Nares (nose)', kind: 'olfactory' },
] as const satisfies readonly Site[]

export type SiteId = (typeof SITES)[number]['id']
export const SITE_BY_ID = indexById<Site>(SITES)

/**
 * Which site kinds are valid for each modality.
 * Clinical reviewers can change this table without touching any UI code.
 */
const SITE_KINDS_BY_MODALITY: Record<ModalityId, SiteKind> = {
  tactile: 'body',
  proprioceptive: 'body',
  nociceptive: 'body',
  thermal: 'body',
  auditory: 'auditory',
  visual: 'visual',
  olfactory: 'olfactory',
}

/** Sites a clinician may choose for the given stimulus. */
export function sitesForStimulus(stimulusId: string | null | undefined): Site[] {
  if (!stimulusId) return []
  const stimulus = STIMULUS_BY_ID[stimulusId]
  if (!stimulus) return []
  const kind = SITE_KINDS_BY_MODALITY[stimulus.modality as ModalityId]
  return SITES.filter((site: Site) => {
    if (site.kind !== kind) return false
    if (stimulus.modality === 'proprioceptive') return site.limb === true
    return true
  })
}

export function isValidSiteForStimulus(stimulusId: string, siteId: string): boolean {
  return sitesForStimulus(stimulusId).some((site) => site.id === siteId)
}
