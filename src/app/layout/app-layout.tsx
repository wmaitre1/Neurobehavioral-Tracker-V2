import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { MenuIcon } from 'lucide-react'
import { ErrorBoundary } from '@/components/error-boundary'
import { ShortcutHelpDialog } from '@/components/shortcut-help-dialog'
import { IconButton } from '@/components/icon-button'
import { Sheet, SheetTitle } from '@/components/ui/sheet'
import { useRecordCounts } from '@/db/queries'
import { useHotkey } from '@/hooks/use-hotkey'
import { requestPersistence } from '@/lib/storage'
import { DemoStrip } from './demo-strip'
import { Sidebar } from './sidebar'
import { StorageWarning } from './storage-warning'

export function AppLayout() {
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const mainRef = useRef<HTMLElement>(null)
  const location = useLocation()
  const counts = useRecordCounts()

  useHotkey('?', () => setShortcutsOpen(true))

  // Ask the browser to keep our data once there is something worth keeping.
  useEffect(() => {
    if ((counts?.total ?? 0) > 0) void requestPersistence()
  }, [counts?.total])

  // Move focus to the page on navigation so screen-reader users hear the new page.
  useEffect(() => {
    mainRef.current?.focus({ preventScroll: true })
  }, [location.pathname])

  const showShortcuts = () => setShortcutsOpen(true)

  return (
    <div className="flex h-dvh flex-col bg-background print:h-auto">
      <a
        href="#main"
        onClick={(event) => {
          event.preventDefault()
          mainRef.current?.focus()
        }}
        className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to main content
      </a>
      <DemoStrip />
      <StorageWarning />

      {/* Sidebar and page scroll independently, so the sidebar always fits below the notice strip. */}
      <div className="flex min-h-0 flex-1 print:block">
        <aside className="no-print hidden w-64 shrink-0 overflow-y-auto border-r bg-sidebar min-[900px]:block">
          <Sidebar onShowShortcuts={showShortcuts} />
        </aside>

        <div className="flex min-w-0 flex-1 scroll-pb-24 flex-col overflow-y-auto print:overflow-visible">
          <div className="no-print flex items-center gap-2 border-b px-3 py-2 min-[900px]:hidden">
            <IconButton size="icon" label="Open menu" onPress={() => setMenuOpen(true)}>
              <MenuIcon />
            </IconButton>
            <span className="text-sm font-semibold">Neurobehavioral Tracker</span>
          </div>
          <main id="main" ref={mainRef} tabIndex={-1} className="flex-1 p-4 outline-none lg:px-6 lg:py-4">
            <div className="mx-auto flex max-w-[1400px] flex-col gap-4">
              <ErrorBoundary resetKey={location.pathname}>
                <Outlet />
              </ErrorBoundary>
            </div>
          </main>
        </div>
      </div>

      <Sheet isOpen={menuOpen} onOpenChange={setMenuOpen} side="left" className="w-72 p-0">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <Sidebar onShowShortcuts={showShortcuts} onNavigate={() => setMenuOpen(false)} />
      </Sheet>
      <ShortcutHelpDialog isOpen={shortcutsOpen} onOpenChange={setShortcutsOpen} />
    </div>
  )
}
