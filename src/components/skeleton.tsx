import { cn } from '@/lib/utils'

/** A placeholder block shaped like the content that is loading. Pulses unless reduced motion is set. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('animate-pulse rounded-md bg-muted motion-reduce:animate-none', className)} />
}

/** Generic page placeholder: heading, a tab row, and a panel with rows. */
export function PageSkeleton({ rows = 6, tabs = true }: { rows?: number; tabs?: boolean }) {
  return (
    <div role="status" aria-label="Loading" className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>
      {tabs && (
        <div className="flex gap-4 border-b pb-2">
          {['w-16', 'w-20', 'w-14', 'w-[4.5rem]'].map((w) => (
            <Skeleton key={w} className={cn('h-5', w)} />
          ))}
        </div>
      )}
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-5 shadow-card">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-4">
            <Skeleton className="h-4 w-28" />
            <Skeleton className={cn('h-4', i % 3 === 0 ? 'w-2/3' : i % 3 === 1 ? 'w-1/2' : 'w-3/5')} />
          </div>
        ))}
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  )
}
