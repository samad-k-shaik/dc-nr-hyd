// Why this file: a status has the same words and colour everywhere.

import clsx from 'clsx'
import type { DocumentSummary } from '../../api/types'
import { Spinner } from '../../components/Spinner'
import { isWorking, statusLabel } from './status'

/** The small coloured label that shows a document's status. */
export function StatusBadge({ document }: { document: DocumentSummary }) {
  const working = isWorking(document)
  const color =
    document.status === 'failed'
      ? 'bg-red-50 text-red-700 ring-red-600/20'
      : document.status === 'needs_review'
        ? 'bg-amber-50 text-amber-800 ring-amber-600/25'
        : working
          ? 'bg-sky-50 text-sky-700 ring-sky-600/20'
          : 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset',
        color,
      )}
    >
      {working && <Spinner className="size-3" />}
      {statusLabel(document)}
    </span>
  )
}
