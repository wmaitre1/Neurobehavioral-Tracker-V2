/** A selectable option in any controlled vocabulary. */
export interface Option<Id extends string = string> {
  id: Id
  label: string
  /** Plain-language definition shown in the ⓘ tooltip. */
  definition?: string
}

/** Builds an id → option lookup from a list. */
export function indexById<T extends { id: string }>(items: readonly T[]): Record<string, T> {
  return Object.fromEntries(items.map((item) => [item.id, item]))
}

/** Returns the label for an id, falling back to the id itself. */
export function labelOf(list: Record<string, { label: string }>, id: string | null | undefined): string {
  if (!id) return '—'
  return list[id]?.label ?? id
}
