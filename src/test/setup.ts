import 'fake-indexeddb/auto'
import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach } from 'vitest'
import { cleanup } from '@testing-library/react'
import { db } from '@/db/db'
import { resetPrefsCache } from '@/lib/prefs'

beforeEach(async () => {
  await db.delete()
  await db.open()
  localStorage.clear()
  resetPrefsCache()
})

afterEach(() => cleanup())
