import { Trash2Icon } from 'lucide-react'
import { IconButton } from '@/components/icon-button'
import type { CommandTrial } from '@/domain/schemas'
import { COMMAND_RESULT_BY_ID, commandLabel, labelOf } from '@/domain/vocab'
import { formatTime } from '@/lib/format'
import { deleteCommandTrial } from './command-actions'

export function CommandLog({ trials, editable }: { trials: CommandTrial[]; editable: boolean }) {
  if (trials.length === 0) return <p className="text-sm text-muted-foreground">No command trials yet in this session.</p>
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <caption className="sr-only">Command trials in this session, newest first</caption>
        <thead className="text-left text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="py-1.5 pr-3 font-medium">Time</th>
            <th scope="col" className="py-1.5 pr-3 font-medium">Command</th>
            <th scope="col" className="py-1.5 pr-3 font-medium">Result</th>
            <th scope="col" className="py-1.5 font-medium"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {trials.map((t) => (
            <tr key={t.id} className="border-t">
              <td className="py-1.5 pr-3 tabular-nums">{formatTime(t.t)}</td>
              <td className="py-1.5 pr-3">{commandLabel(t.command, t.customText)}</td>
              <td className="py-1.5 pr-3">{labelOf(COMMAND_RESULT_BY_ID, t.result)}</td>
              <td className="py-1 text-right">
                {editable && (
                  <IconButton
                    className="text-destructive"
                    label={`Delete ${commandLabel(t.command, t.customText)} at ${formatTime(t.t)}`}
                    tooltip="Delete trial (can be undone)"
                    onPress={() => void deleteCommandTrial(t)}
                  >
                    <Trash2Icon />
                  </IconButton>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
