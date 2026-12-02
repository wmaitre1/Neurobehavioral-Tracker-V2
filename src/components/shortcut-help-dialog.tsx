import { Dialog, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Kbd, KbdGroup } from '@/components/ui/kbd'
import { MOD_LABEL } from '@/hooks/use-hotkey'
import { usePrefs } from '@/lib/prefs'

interface ShortcutHelpDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

const ROWS: { keys: string[]; action: string; scoped?: boolean }[] = [
  { keys: ['Tab'], action: 'Move to the next group (Stimulus → Site → Response → Latency)' },
  { keys: ['←', '→', '↑', '↓'], action: 'Choose within a group' },
  { keys: ['1', '…', '9'], action: 'Pick the nth option in the focused group', scoped: true },
  { keys: ['A', '…', 'Z'], action: 'Jump to the next option starting with that letter', scoped: true },
  { keys: ['Enter'], action: 'Save the trial (when complete)' },
  { keys: [MOD_LABEL, 'Enter'], action: 'Same again: repeat the last trial' },
  { keys: [MOD_LABEL, 'Z'], action: 'Undo the last saved trial' },
  { keys: ['C', 'I', 'N', 'E'], action: 'Commands: Correct / Incorrect / No response / Equivocal (when the result buttons have focus)', scoped: true },
  { keys: ['?'], action: 'Show this list' },
]

export function ShortcutHelpDialog({ isOpen, onOpenChange }: ShortcutHelpDialogProps) {
  const { shortcutsEnabled } = usePrefs()
  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>Keyboard shortcuts</DialogTitle>
        <DialogDescription>
          Single-key shortcuts only work while focus is inside their group.
          {!shortcutsEnabled && ' They are currently turned off in Settings.'}
        </DialogDescription>
      </DialogHeader>
      <table className="w-full text-sm">
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.action} className={row.scoped && !shortcutsEnabled ? 'text-muted-foreground line-through' : undefined}>
              <td className="py-1.5 pr-3 align-top whitespace-nowrap">
                <KbdGroup>
                  {row.keys.map((k) => (
                    <Kbd key={k}>{k}</Kbd>
                  ))}
                </KbdGroup>
              </td>
              <td className="py-1.5">{row.action}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Dialog>
  )
}
