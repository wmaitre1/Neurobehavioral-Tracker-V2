import { useSyncExternalStore } from 'react'

/** Every localStorage key V2 writes starts with this prefix (V1 shares the origin). */
export const PREFIX = 'nbrt-v2:'
const PREFS_KEY = `${PREFIX}prefs`

export interface Prefs {
  /** Current clinician's initials, used for new sessions and the audit trail. */
  clinician: string
  /** Remembered discipline per clinician initials. */
  disciplineByClinician: Record<string, 'OT' | 'PT' | 'SLP'>
  /** Single-key shortcuts inside groups (WCAG 2.1.4 lets users turn these off). */
  shortcutsEnabled: boolean
  theme: 'system' | 'light' | 'dark'
  tempUnit: 'C' | 'F'
  /** For shared workstations: wipe local data after each session is ended. */
  clearOnEndSession: boolean
  lastExportAt: string | null
}

export const DEFAULT_PREFS: Prefs = {
  clinician: '',
  disciplineByClinician: {},
  shortcutsEnabled: true,
  theme: 'system',
  tempUnit: 'C',
  clearOnEndSession: false,
  lastExportAt: null,
}

let cache: Prefs | null = null
const listeners = new Set<() => void>()

function read(): Prefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY)
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : { ...DEFAULT_PREFS }
  } catch {
    return { ...DEFAULT_PREFS }
  }
}

export function getPrefs(): Prefs {
  if (!cache) cache = read()
  return cache
}

export function setPrefs(patch: Partial<Prefs>): void {
  cache = { ...getPrefs(), ...patch }
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(cache))
  } catch {
    // Storage may be unavailable (private window, locked-down profile); keep in memory.
  }
  listeners.forEach((listener) => listener())
}

/** Resets in-memory prefs after a data clear. */
export function resetPrefsCache(): void {
  cache = null
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function usePrefs(): Prefs {
  return useSyncExternalStore(subscribe, getPrefs, getPrefs)
}

/** Removes only V2's own localStorage keys. Never calls localStorage.clear(). */
export function removeOwnLocalStorageKeys(): void {
  try {
    const own: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key?.startsWith(PREFIX)) own.push(key)
    }
    own.forEach((key) => localStorage.removeItem(key))
  } catch {
    // ignore
  }
  resetPrefsCache()
}
