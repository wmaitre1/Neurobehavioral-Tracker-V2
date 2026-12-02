import { Link } from 'react-router'
import { EmptyState } from '@/components/empty-state'

export function NotFound({ what = 'page' }: { what?: string }) {
  return (
    <EmptyState title={`That ${what} doesn't exist`} action={<Link to="/" className="text-primary underline">Go to patients</Link>}>
      It may have been deleted, or the data in this browser was cleared.
    </EmptyState>
  )
}
