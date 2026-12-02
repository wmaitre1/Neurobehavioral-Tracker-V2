import { PREFIX } from './prefs'

export interface StorageStatus {
  /** True when the browser promised not to evict this site's data. */
  persisted: boolean | null
  usageBytes: number | null
  quotaBytes: number | null
}

export async function getStorageStatus(): Promise<StorageStatus> {
  const status: StorageStatus = { persisted: null, usageBytes: null, quotaBytes: null }
  try {
    if (navigator.storage?.persisted) status.persisted = await navigator.storage.persisted()
    if (navigator.storage?.estimate) {
      const estimate = await navigator.storage.estimate()
      status.usageBytes = estimate.usage ?? null
      status.quotaBytes = estimate.quota ?? null
    }
  } catch {
    // Unsupported; leave nulls.
  }
  return status
}

/** Asks the browser to keep this site's data. Granted on heuristics; never prompts in Chrome/Edge. */
export async function requestPersistence(): Promise<boolean> {
  try {
    if (navigator.storage?.persist) return await navigator.storage.persist()
  } catch {
    // ignore
  }
  return false
}

export type SelfTestResult = 'ok' | 'temporary' | 'unavailable'

const SELF_TEST_KEY = `${PREFIX}self-test`

/**
 * Detects storage that will not survive: unavailable storage, or a private /
 * incognito window (very small quota is a reliable signal in Chromium).
 */
export async function storageSelfTest(): Promise<SelfTestResult> {
  try {
    const value = String(Date.now())
    localStorage.setItem(SELF_TEST_KEY, value)
    const readBack = localStorage.getItem(SELF_TEST_KEY)
    localStorage.removeItem(SELF_TEST_KEY)
    if (readBack !== value) return 'unavailable'
    if (!('indexedDB' in window)) return 'unavailable'
    const { quotaBytes } = await getStorageStatus()
    if (quotaBytes !== null && quotaBytes < 200 * 1024 * 1024) return 'temporary'
    return 'ok'
  } catch {
    return 'unavailable'
  }
}

export function formatBytes(bytes: number | null): string {
  if (bytes === null) return 'unknown'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`
  return `${(bytes / 1024 ** 3).toFixed(1)} GB`
}
