import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Section } from '@/components/section'
import { Button } from '@/components/ui/button'
import { applyImport, parseImport, type ImportPreview } from '@/lib/data-io/import-json'
import { migrateV1, readV1 } from '@/lib/data-io/v1-migrate'
import { ImportPreviewCard } from './import-preview'

/** Shown only when V1's demo data is present in this browser (same origin). */
export function V1ImportSection() {
  const v1 = useMemo(readV1, [])
  const [preview, setPreview] = useState<ImportPreview | null>(null)
  const [notes, setNotes] = useState<string[]>([])
  const [busy, setBusy] = useState(false)

  if (!v1) return null

  const prepare = async () => {
    const { envelope, issues } = migrateV1(v1)
    const result = await parseImport(JSON.stringify(envelope))
    if (!result.ok) {
      toast.error(`V1 data could not be converted: ${result.errors[0]}`)
      return
    }
    setNotes(issues)
    setPreview(result.preview)
  }

  const confirm = async () => {
    if (!preview) return
    setBusy(true)
    try {
      await applyImport(preview.envelope)
      toast.success('V1 demo data imported. V1 itself was not changed.')
      setPreview(null)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Section
      title="Import V1 demo data"
      description="This browser has data from the V1 prototype. Import it here to see it in V2. V1 patient initials are replaced with generated codes, and V1 is left unchanged."
    >
      {!preview ? (
        <Button variant="outline" onPress={() => void prepare()}>
          Review V1 data…
        </Button>
      ) : (
        <ImportPreviewCard
          preview={preview}
          notes={notes}
          onConfirm={() => void confirm()}
          onCancel={() => setPreview(null)}
          busy={busy}
        />
      )}
    </Section>
  )
}
