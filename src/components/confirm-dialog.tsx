import type { ReactNode } from 'react'
import {
  AlertDialog,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { AsyncButton } from '@/components/async-button'
import { Button } from '@/components/ui/button'

interface ConfirmDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  title: string
  /** Say exactly what will happen, with counts (NN/g confirmation guidance). */
  children: ReactNode
  confirmLabel: string
  onConfirm: () => void | Promise<void>
  destructive?: boolean
  /** Optional extra action shown before the confirm button, e.g. "Export first". */
  secondary?: { label: string; onPress: () => void | Promise<void> }
}

/** Confirmation for serious, irreversible actions only. Focus starts on Cancel. */
export function ConfirmDialog({
  isOpen,
  onOpenChange,
  title,
  children,
  confirmLabel,
  onConfirm,
  destructive = false,
  secondary,
}: ConfirmDialogProps) {
  return (
    <AlertDialog isOpen={isOpen} onOpenChange={onOpenChange} className="sm:max-w-md data-[size=default]:sm:max-w-md">
      <AlertDialogHeader>
        <AlertDialogTitle>{title}</AlertDialogTitle>
        <AlertDialogDescription>{children}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <Button variant="outline" autoFocus onPress={() => onOpenChange(false)}>
          Cancel
        </Button>
        {secondary && (
          <AsyncButton variant="secondary" onPress={secondary.onPress}>
            {secondary.label}
          </AsyncButton>
        )}
        <AsyncButton
          variant={destructive ? 'destructive' : 'default'}
          className={destructive ? 'bg-destructive text-white hover:bg-destructive/90' : undefined}
          onPress={async () => {
            await onConfirm()
            onOpenChange(false)
          }}
        >
          {confirmLabel}
        </AsyncButton>
      </AlertDialogFooter>
    </AlertDialog>
  )
}
