import { describe, expect, it } from 'vitest'
import { db } from '@/db/db'
import { getPrefs, setPrefs } from '@/lib/prefs'
import { clearAllLocalData } from './clear'
import { csvCell, toCsv } from './csv'
import { buildDataDictionary } from './data-dictionary'
import { buildExport } from './export-json'
import { applyImport, parseImport } from './import-json'
import { buildSamplePatient } from './sample-data'
import { readSnapshot } from './snapshot'
import { migrateV1, V1_KEY } from './v1-migrate'

const sortById = <T extends { id: string }>(rows: T[]) => [...rows].sort((a, b) => a.id.localeCompare(b.id))

describe('export → clear → import round trip', () => {
  it('is lossless', async () => {
    await applyImport(buildSamplePatient(new Set(), 7))
    const before = await readSnapshot()
    const exported = JSON.stringify(await buildExport())

    await clearAllLocalData()
    expect(await db.patients.count()).toBe(0)

    const parsed = await parseImport(exported)
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(parsed.preview.existing).toBe(0)
    await applyImport(parsed.preview.envelope)

    const after = await readSnapshot()
    for (const table of Object.keys(before) as (keyof typeof before)[]) {
      if (table === 'auditEvents') continue // the import itself adds one audit row
      expect(sortById(after[table] as { id: string }[])).toEqual(sortById(before[table] as { id: string }[]))
    }
    expect(after.auditEvents.length).toBe(before.auditEvents.length + 1)
  })

  it('reports existing records as updates on re-import', async () => {
    await applyImport(buildSamplePatient(new Set(), 3))
    const envelope = await buildExport()
    const total = Object.values(envelope.counts).reduce((a, b) => a + b, 0)
    const parsed = await parseImport(JSON.stringify(envelope))
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(parsed.preview.added).toBe(0)
    expect(parsed.preview.existing).toBe(total)
  })
})

describe('import validation', () => {
  it('rejects non-JSON and foreign files without writing', async () => {
    expect((await parseImport('not json')).ok).toBe(false)
    expect((await parseImport('{"sessions":[]}')).ok).toBe(false)
  })

  it('rejects a file containing an invalid record', async () => {
    const envelope = buildSamplePatient(new Set(), 1)
    ;(envelope.data.crsrEntries[0] as { auditory: number }).auditory = 99
    const result = await parseImport(JSON.stringify(envelope))
    expect(result.ok).toBe(false)
  })

  it('rejects files from a newer schema version', async () => {
    const envelope = { ...buildSamplePatient(new Set(), 1), schemaVersion: 99 }
    const result = await parseImport(JSON.stringify(envelope))
    expect(result.ok).toBe(false)
  })
})

describe('clear my local data', () => {
  it("removes only V2's data and keys, leaving V1 and other sites' keys", async () => {
    localStorage.setItem(V1_KEY, '{"sessions":[]}')
    localStorage.setItem('some-other-project', 'keep')
    setPrefs({ clinician: 'AB' })
    await applyImport(buildSamplePatient(new Set(), 2))

    await clearAllLocalData()

    expect(await db.patients.count()).toBe(0)
    expect(await db.auditEvents.count()).toBe(0)
    expect(localStorage.getItem(V1_KEY)).not.toBeNull()
    expect(localStorage.getItem('some-other-project')).toBe('keep')
    expect(localStorage.getItem('nbrt-v2:prefs')).toBeNull()
    expect(getPrefs().clinician).toBe('')
  })
})

describe('V1 migration', () => {
  const v1 = {
    sessions: [{ id: 'v1s', pt: 'JD', clin: 'AB', disc: 'PT', dt: '2026-11-30T09:00', inj: 'TBI', pos: 'Supine', conf: ['Eyes closed', 'Eyes spontaneously open', 'Fatigue'], notes: '' }],
    stimuli: [
      { session: 'v1s', time: '2026-11-30T09:01:00.000Z', type: 'Cold', site: 'RUE', response: 'Withdrawal', lat: 'Immediate', familiar: false },
      { session: 'v1s', time: '2026-11-30T09:02:00.000Z', type: 'Voice', site: 'RUE', response: 'No response', lat: 'Immediate', familiar: false },
    ],
    commands: [{ session: 'v1s', time: '2026-11-30T09:03:00.000Z', command: 'Squeeze my hand', result: 'Correct' }],
    crsr: [{ session: 'v1s', time: '2026-11-30T09:04:00.000Z', vals: [99, 0, 0, 0, 0, 0], total: 99 }],
  }

  it('imports valid records, skips invalid ones with a note, and drops initials', async () => {
    const { envelope, issues } = migrateV1(v1)
    expect(envelope.data.patients).toHaveLength(1)
    expect(envelope.data.patients[0].code).toMatch(/^DEMO-/)
    expect(envelope.data.sessions[0]).toMatchObject({ eyeState: 'closed', confounders: ['fatigue'], discipline: 'PT' })
    expect(envelope.data.stimulusTrials).toHaveLength(1)
    expect(envelope.data.commandTrials).toHaveLength(1)
    expect(envelope.data.crsrEntries).toHaveLength(0)
    expect(issues.some((i) => i.includes('Voice'))).toBe(true)
    expect(issues.some((i) => i.includes('CRS-R'))).toBe(true)
    expect(JSON.stringify(envelope)).not.toContain('"JD"')

    const parsed = await parseImport(JSON.stringify(envelope))
    expect(parsed.ok).toBe(true)
  })
})

describe('CSV and data dictionary', () => {
  it('neutralises spreadsheet formulas', () => {
    expect(csvCell('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`)
    expect(csvCell('-1')).toBe("'-1")
    expect(csvCell('a,b')).toBe('"a,b"')
  })

  it('flattens nested vitals into columns', () => {
    const csv = toCsv([{ id: '1', vitals: { hr: 80 } }])
    expect(csv.split('\r\n')[0]).toBe('id,vitals.hr')
  })

  it('documents every schema field', () => {
    expect(() => buildDataDictionary()).not.toThrow()
    expect(buildDataDictionary().length).toBeGreaterThan(50)
  })
})
