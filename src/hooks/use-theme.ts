import { useEffect, useSyncExternalStore } from 'react'
import { usePrefs } from '@/lib/prefs'

const query = () => window.matchMedia('(prefers-color-scheme: dark)')

function subscribeSystem(listener: () => void) {
  const mq = query()
  mq.addEventListener('change', listener)
  return () => mq.removeEventListener('change', listener)
}

/** "light" or "dark" after applying the user's preference over the system setting. */
export function useResolvedTheme(): 'light' | 'dark' {
  const { theme } = usePrefs()
  const systemDark = useSyncExternalStore(subscribeSystem, () => query().matches, () => false)
  if (theme === 'system') return systemDark ? 'dark' : 'light'
  return theme
}

/** Keeps the `dark` class on <html> in sync with the resolved theme. */
export function useApplyTheme(): void {
  const resolved = useResolvedTheme()
  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolved === 'dark')
    document.documentElement.style.colorScheme = resolved
  }, [resolved])
}
