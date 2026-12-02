import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { Loader2Icon } from 'lucide-react'
import { Button } from '@/components/ui/button'

type ButtonProps = ComponentProps<typeof Button>

interface AsyncButtonProps extends Omit<ButtonProps, 'onPress' | 'children'> {
  /** May return a promise; the button shows a spinner and ignores repeat presses until it settles. */
  onPress: () => unknown
  children: ReactNode
  /** Optional text while working, e.g. "Exporting…". Defaults to the normal label. */
  pendingLabel?: ReactNode
}

/**
 * A button that gives feedback for slow actions: spinner, aria-busy, a polite
 * "Working…" status for screen readers, and no double submits.
 *
 * Pending state is managed here rather than with React Aria's `isPending`, whose
 * announcement references the button and dangles when an action navigates away.
 */
export function AsyncButton({ onPress, children, pendingLabel, ...props }: AsyncButtonProps) {
  const [pending, setPending] = useState(false)
  const mounted = useRef(true)
  useEffect(
    () => () => {
      mounted.current = false
    },
    [],
  )

  return (
    <>
      <Button
        {...props}
        aria-busy={pending || undefined}
        onPress={async () => {
          if (pending) return
          setPending(true)
          try {
            await onPress()
          } finally {
            if (mounted.current) setPending(false)
          }
        }}
      >
        {pending ? (
          <>
            <Loader2Icon className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
            {pendingLabel ?? children}
          </>
        ) : (
          children
        )}
      </Button>
      <span role="status" className="sr-only">
        {pending ? 'Working…' : ''}
      </span>
    </>
  )
}
