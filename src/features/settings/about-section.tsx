import { Section } from '@/components/section'
import { NonDiagnosticNote } from '@/components/non-diagnostic-note'
import { formatDateTime } from '@/lib/format'

export const ISSUES_URL = 'https://github.com/wmaitre1/Neurobehavioral-Tracker-V2/issues/new/choose'

export function AboutSection() {
  return (
    <Section title="About">
      <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[max-content_1fr]">
        <dt className="text-muted-foreground">Version</dt>
        <dd>
          {__APP_VERSION__} <span className="font-mono text-xs text-muted-foreground">({__GIT_SHA__})</span>
        </dd>
        <dt className="text-muted-foreground">Built</dt>
        <dd>{formatDateTime(__BUILD_DATE__)}</dd>
      </dl>
      <NonDiagnosticNote className="mt-3" />
      <p className="mt-3 text-sm">
        Found a problem?{' '}
        <a href={ISSUES_URL} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-2">
          Report it on GitHub
        </a>
        . You can attach an export file if it helps, but only ever with demo data.
      </p>
    </Section>
  )
}
