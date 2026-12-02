/**
 * Serialises one CSV cell. Values that start with = + - @ are prefixed with an
 * apostrophe so spreadsheet apps don't execute them as formulas (CSV injection).
 */
export function csvCell(value: unknown): string {
  if (value === null || value === undefined) return ''
  let text = Array.isArray(value) ? value.join('|') : typeof value === 'object' ? JSON.stringify(value) : String(value)
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/** Builds CSV text. Nested objects (e.g. vitals) are flattened to "vitals.hr" columns. */
export function toCsv(rows: readonly Record<string, unknown>[], columns?: string[]): string {
  const flat = rows.map((row) => flatten(row))
  const cols = columns ?? [...new Set(flat.flatMap((row) => Object.keys(row)))]
  const lines = [cols.map(csvCell).join(','), ...flat.map((row) => cols.map((c) => csvCell(row[c])).join(','))]
  return lines.join('\r\n') + '\r\n'
}

function flatten(row: Record<string, unknown>, prefix = ''): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(row)) {
    const name = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === 'object' && !Array.isArray(value) && name !== 'before' && name !== 'after') {
      Object.assign(out, flatten(value as Record<string, unknown>, name))
    } else {
      out[name] = value
    }
  }
  return out
}
