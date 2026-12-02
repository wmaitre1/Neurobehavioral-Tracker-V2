import { useEffect, useState } from 'react'
import { TriangleAlertIcon } from 'lucide-react'
import { storageSelfTest, type SelfTestResult } from '@/lib/storage'

/** Warns on first load when browser storage looks temporary (private window, locked-down profile). */
export function StorageWarning() {
  const [result, setResult] = useState<SelfTestResult | null>(null)

  useEffect(() => {
    void storageSelfTest().then(setResult)
  }, [])

  if (result === null || result === 'ok') return null

  return (
    <div role="alert" className="no-print flex items-start justify-center gap-2 border-b border-destructive/40 bg-destructive/10 px-3 py-2 text-sm">
      <TriangleAlertIcon className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
      <p>
        {result === 'unavailable'
          ? 'This browser is blocking local storage, so nothing you enter can be saved. Try a normal (not private) window.'
          : 'This looks like a private or temporary browser window. Data will be lost when it closes. Export before you finish.'}
      </p>
    </div>
  )
}
