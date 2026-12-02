import { PageHeader } from '@/components/page-header'
import { AboutSection } from './about-section'
import { ClearDataSection } from './clear-data-section'
import { DiagnosticsSection } from './diagnostics-section'
import { ExportSection } from './export-section'
import { ImportSection } from './import-section'
import { PreferencesSection } from './preferences-section'
import { SampleDataSection } from './sample-data-section'
import { StorageSection } from './storage-section'
import { V1ImportSection } from './v1-import-section'

export function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings & Data" description="Export, import and clear the data stored in this browser." />
      <div className="grid gap-4 xl:grid-cols-2">
        <ExportSection />
        <ImportSection />
        <V1ImportSection />
        <SampleDataSection />
        <StorageSection />
        <ClearDataSection />
        <PreferencesSection />
        <DiagnosticsSection />
        <AboutSection />
      </div>
    </>
  )
}
