import { Link } from 'react-router'
import { useRecordCounts } from '@/db/queries'
import { formatDaysAgo } from '@/lib/format'
import { usePrefs } from '@/lib/prefs'
import { cn } from '@/lib/utils'

/** "Last export: 3 days ago". Turns amber when there is unexported data older than a day. */
export function LastExportIndicator({ className }: { className?: string }) {
  const { lastExportAt } = usePrefs()
  const counts = useRecordCounts()
  const hasData = (counts?.total ?? 0) > 0
  const stale = hasData && (!lastExportAt || Date.now() - Date.parse(lastExportAt) > 86_400_000)

  return (
    <Link
      to="/settings"
      className={cn(
        'block rounded-md px-2 py-1 text-xs hover:bg-muted',
        stale ? 'bg-warning-bg text-foreground' : 'text-muted-foreground',
        className,
      )}
    >
      Last export: <span className="font-medium">{formatDaysAgo(lastExportAt)}</span>
      {stale && <span className="block">Export to keep a copy</span>}
    </Link>
  )
}
