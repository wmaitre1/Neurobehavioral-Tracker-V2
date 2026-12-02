import { toast } from 'sonner'

/** 8 s, longer than the common 5 s, since toasts are a convenience and not the only way to undo. */
export const UNDO_TOAST_MS = 8000

/** Shows a toast with an Undo action. The same undo is always also available inline. */
export function toastWithUndo(message: string, undo: () => Promise<void>): void {
  toast.success(message, {
    duration: UNDO_TOAST_MS,
    action: {
      label: 'Undo',
      onClick: () => {
        void undo().then(() => toast('Undone'))
      },
    },
  })
}
