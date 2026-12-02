import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'

/** The persistent "test build" notice that replaces V1's large PHI banner. */
export function DemoStrip() {
  const [open, setOpen] = useState(false)
  return (
    <div className="no-print flex items-center justify-center gap-2 bg-warning-bg px-3 py-1 text-center text-xs text-foreground">
      <span>
        <strong>Test build</strong> · demo data only · stored in this browser only
      </span>
      <Button variant="link" size="xs" className="h-auto p-0 text-xs underline" onPress={() => setOpen(true)}>
        Details
      </Button>
      <Dialog isOpen={open} onOpenChange={setOpen} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>About this test build</DialogTitle>
          <DialogDescription>For testing with fictional data only.</DialogDescription>
        </DialogHeader>
        <ul className="list-disc space-y-1.5 pl-5 text-sm">
          <li>
            <strong>Do not enter real patient information.</strong> Patients get generated codes such as DEMO-7F3K.
            There are no name or initials fields.
          </li>
          <li>Everything you enter stays in this browser on this computer. Nothing is sent anywhere.</li>
          <li>
            Some hospital computers erase browser data when you log off. Use <em>Settings &amp; Data → Export</em> to
            keep a copy.
          </li>
          <li>The app describes observed responses. It does not diagnose and is not a CRS-R substitute.</li>
        </ul>
      </Dialog>
    </div>
  )
}
