/** Shown on entry panels when the session is closed. */
export function ClosedSessionNotice() {
  return (
    <p role="status" className="rounded-lg border border-dashed bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
      This session is closed. Use <strong>Reopen</strong> above to add or change trials.
    </p>
  )
}
