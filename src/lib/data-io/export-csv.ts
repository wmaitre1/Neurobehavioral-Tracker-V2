import { strToU8, zipSync } from 'fflate'
import { dateStamp } from '@/lib/download'
import { setPrefs } from '@/lib/prefs'
import { toCsv } from './csv'
import { buildDataDictionary } from './data-dictionary'
import { readSnapshot } from './snapshot'

/** Downloads a zip with one CSV per table plus data-dictionary.csv. */
export async function downloadCsvZip(): Promise<string> {
  const data = await readSnapshot()
  const files: Record<string, Uint8Array> = {}
  for (const [table, rows] of Object.entries(data)) {
    files[`${table}.csv`] = strToU8(toCsv(rows as Record<string, unknown>[]))
  }
  files['data-dictionary.csv'] = strToU8(
    toCsv(buildDataDictionary() as unknown as Record<string, unknown>[], ['table', 'field', 'description', 'allowedValues']),
  )
  const zip = zipSync(files)
  const filename = `nbrt-v2-csv-${dateStamp()}.zip`
  const url = URL.createObjectURL(new Blob([zip as BlobPart], { type: 'application/zip' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  setPrefs({ lastExportAt: new Date().toISOString() })
  return filename
}
