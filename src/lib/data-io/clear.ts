import { db } from '@/db/db'
import { removeOwnLocalStorageKeys } from '@/lib/prefs'

/**
 * Deletes V2's IndexedDB database and V2's own localStorage keys.
 * Never calls localStorage.clear(): V1 and other projects share this origin.
 */
export async function clearAllLocalData(): Promise<void> {
  await db.delete()
  removeOwnLocalStorageKeys()
  await db.open()
}
