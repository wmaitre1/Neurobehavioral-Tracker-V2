import { z } from 'zod'

/** Builds a z.enum from a vocabulary list's ids. */
export function enumOf<const T extends readonly { id: string }[]>(list: T) {
  const ids = list.map((item) => item.id) as unknown as [T[number]['id'], ...T[number]['id'][]]
  return z.enum(ids)
}

export const isoDateTime = z.iso.datetime({ offset: true })
export const isoDate = z.iso.date()

/** Fields every stored record carries. */
export const baseRecord = z.object({
  id: z.string().min(1),
  createdAt: isoDateTime,
  updatedAt: isoDateTime,
  /** Soft delete: set to hide a record, cleared to undo. */
  deletedAt: isoDateTime.nullable(),
})

export type BaseRecord = z.infer<typeof baseRecord>

/** Field names managed by the repository, never supplied by forms. */
export type ManagedFields = keyof BaseRecord
