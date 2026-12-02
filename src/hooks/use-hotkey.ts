import { useEffect, useRef } from 'react'

export interface HotkeyOptions {
  /** Require Ctrl (Windows/Linux) or ⌘ (macOS). */
  mod?: boolean
  /** Fire even when focus is in a text field. Default false. */
  inTextFields?: boolean
  enabled?: boolean
}

export const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)
export const MOD_LABEL = isMac ? '⌘' : 'Ctrl'

export function isTextField(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true
  if (target instanceof HTMLTextAreaElement) return true
  if (target instanceof HTMLSelectElement) return true
  if (target instanceof HTMLInputElement) {
    return !['radio', 'checkbox', 'button', 'submit', 'reset', 'range', 'color', 'file'].includes(target.type)
  }
  return false
}

/**
 * Registers a document-level keyboard shortcut. Global shortcuts use a modifier
 * key (WCAG 2.1.4); single-key shortcuts live on focused components instead.
 */
export function useHotkey(key: string, handler: (event: KeyboardEvent) => void, options: HotkeyOptions = {}): void {
  const { mod = false, inTextFields = false, enabled = true } = options
  const handlerRef = useRef(handler)
  handlerRef.current = handler

  useEffect(() => {
    if (!enabled) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return
      if (event.key.toLowerCase() !== key.toLowerCase()) return
      const modPressed = isMac ? event.metaKey : event.ctrlKey
      if (mod !== modPressed) return
      if (!inTextFields && isTextField(event.target)) return
      handlerRef.current(event)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [key, mod, inTextFields, enabled])
}
