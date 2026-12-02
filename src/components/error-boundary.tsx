import { Component, type ErrorInfo, type ReactNode } from 'react'
import { TriangleAlertIcon } from 'lucide-react'
import { AsyncButton } from '@/components/async-button'
import { Button } from '@/components/ui/button'
import { downloadJsonExport } from '@/lib/data-io/export-json'

interface ErrorBoundaryProps {
  children: ReactNode
  /** When this changes (e.g. the user navigates away), a caught error is cleared. Healthy screens are not remounted. */
  resetKey?: string
}

interface ErrorBoundaryState {
  error: Error | null
}

/**
 * Catches a crash in one screen so the rest of the app keeps working, and always
 * offers a way to save the data (export) before reloading.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidUpdate(prev: ErrorBoundaryProps) {
    if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null })
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Screen crashed', error, info.componentStack)
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children
    return (
      <div role="alert" className="mx-auto mt-8 flex max-w-lg flex-col gap-3 rounded-xl border bg-card p-6 shadow-card">
        <div className="flex items-center gap-2">
          <TriangleAlertIcon className="size-5 text-destructive" aria-hidden="true" />
          <h1 className="text-base font-semibold">This screen hit a problem</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Everything you already saved is still stored in this browser. Export a copy first if you're unsure, then
          reload.
        </p>
        <p className="rounded-md bg-muted px-3 py-2 font-mono text-xs text-muted-foreground">{error.message}</p>
        <div className="flex flex-wrap gap-2">
          <AsyncButton variant="outline" onPress={() => downloadJsonExport()}>
            Export my data
          </AsyncButton>
          <Button onPress={() => window.location.reload()}>Reload the app</Button>
        </div>
      </div>
    )
  }
}
