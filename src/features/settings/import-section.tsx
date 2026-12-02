import { useRef, useState, type DragEvent } from 'react'
import { UploadIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Section } from '@/components/section'
import { Button } from '@/components/ui/button'
import { applyImport, parseImport, type ImportPreview } from '@/lib/data-io/import-json'
import { cn } from '@/lib/utils'
import { ImportPreviewCard } from './import-preview'

export function ImportSection() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<ImportPreview | null>(null)
  const [errors, setErrors] = useState<string[]>([])
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState(false)

  const readFile = async (file: File | undefined) => {
    if (!file) return
    setPreview(null)
    setErrors([])
    const result = await parseImport(await file.text())
    if (result.ok) setPreview(result.preview)
    else setErrors(result.errors)
    if (inputRef.current) inputRef.current.value = ''
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    void readFile(event.dataTransfer.files[0])
  }

  const confirm = async () => {
    if (!preview) return
    setBusy(true)
    try {
      await applyImport(preview.envelope)
      toast.success('Import complete')
      setPreview(null)
    } catch (error) {
      toast.error(`Import failed: ${(error as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Section title="Import" description="Load a JSON file exported from this app. Records are merged by id; nothing is deleted.">
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'flex flex-wrap items-center gap-3 rounded-lg border border-dashed p-4',
          dragging && 'border-primary bg-primary/5',
        )}
      >
        <input
          ref={inputRef}
          id="import-file"
          type="file"
          accept="application/json,.json"
          aria-label="Import file"
          hidden
          onChange={(e) => void readFile(e.target.files?.[0])}
        />
        <Button variant="outline" onPress={() => inputRef.current?.click()}>
          <UploadIcon /> Choose a file…
        </Button>
        <span className="text-sm text-muted-foreground">or drag an export file here</span>
      </div>

      {errors.length > 0 && (
        <div role="alert" className="mt-3 rounded-lg border-2 border-destructive bg-destructive/5 p-3 text-sm">
          <p className="font-semibold text-destructive">This file can't be imported. Nothing was changed.</p>
          <ul className="mt-1 list-disc pl-5">
            {errors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </div>
      )}
      {preview && (
        <ImportPreviewCard preview={preview} onConfirm={() => void confirm()} onCancel={() => setPreview(null)} busy={busy} />
      )}
    </Section>
  )
}
