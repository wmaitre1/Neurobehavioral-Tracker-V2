import { useEffect, useState } from 'react'
import { CheckCircle2Icon, TriangleAlertIcon } from 'lucide-react'
import { Section } from '@/components/section'
import { Button } from '@/components/ui/button'
import { formatBytes, getStorageStatus, requestPersistence, storageSelfTest, type SelfTestResult, type StorageStatus } from '@/lib/storage'

export function StorageSection() {
  const [status, setStatus] = useState<StorageStatus | null>(null)
  const [selfTest, setSelfTest] = useState<SelfTestResult | null>(null)

  const refresh = async () => {
    setStatus(await getStorageStatus())
    setSelfTest(await storageSelfTest())
  }

  useEffect(() => {
    void refresh()
  }, [])

  const persisted = status?.persisted === true

  return (
    <Section title="Storage on this computer" description="Data lives in this browser profile. Some hospital computers erase it at log-off.">
      <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[max-content_1fr]">
        <dt className="text-muted-foreground">Protection</dt>
        <dd className="flex items-center gap-1.5">
          {persisted ? (
            <>
              <CheckCircle2Icon className="size-4 text-success" aria-hidden="true" /> Persistent: the browser won't
              clear it automatically
            </>
          ) : (
            <>
              <TriangleAlertIcon className="size-4 text-warning" aria-hidden="true" /> Best-effort: the browser may clear
              it if space runs low
            </>
          )}
        </dd>
        <dt className="text-muted-foreground">Storage check</dt>
        <dd>
          {selfTest === 'ok' && 'Passed'}
          {selfTest === 'temporary' && 'Temporary storage (private window?). Data will be lost when the window closes.'}
          {selfTest === 'unavailable' && 'Storage is blocked. Nothing can be saved.'}
          {selfTest === null && 'Checking…'}
        </dd>
        <dt className="text-muted-foreground">Space used</dt>
        <dd>
          {formatBytes(status?.usageBytes ?? null)} of {formatBytes(status?.quotaBytes ?? null)} available
        </dd>
      </dl>
      {!persisted && (
        <Button
          variant="outline"
          className="mt-3"
          onPress={async () => {
            await requestPersistence()
            await refresh()
          }}
        >
          Ask the browser to keep this data
        </Button>
      )}
    </Section>
  )
}
