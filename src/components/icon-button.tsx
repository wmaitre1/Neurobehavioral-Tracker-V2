import type { ComponentProps, ReactNode } from 'react'
import { TooltipTrigger } from 'react-aria-components'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'

interface IconButtonProps extends Omit<ComponentProps<typeof Button>, 'children' | 'aria-label'> {
  /** Spoken name and visible tooltip, e.g. "Delete trial 3". */
  label: string
  /** Shorter visible tooltip text when the spoken label carries extra detail. */
  tooltip?: string
  children: ReactNode
}

/**
 * Icon-only button with a visible tooltip (hover after a short delay, or keyboard
 * focus) so its meaning never depends on recognising the icon.
 */
export function IconButton({ label, tooltip, children, variant = 'ghost', size = 'icon-sm', ...props }: IconButtonProps) {
  return (
    <TooltipTrigger delay={500} closeDelay={0}>
      <Button variant={variant} size={size} aria-label={label} {...props}>
        {children}
      </Button>
      <Tooltip>{tooltip ?? label}</Tooltip>
    </TooltipTrigger>
  )
}
