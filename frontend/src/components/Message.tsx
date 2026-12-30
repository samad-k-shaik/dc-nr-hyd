// Why this file: information and errors look the same on every page.

import clsx from 'clsx'
import type { ReactNode } from 'react'

/** A box with information or an error. Screen readers read an error aloud. */
export function Message({ kind = 'info', children }: { kind?: 'info' | 'error'; children: ReactNode }) {
  return (
    <div
      role={kind === 'error' ? 'alert' : undefined}
      className={clsx(
        'rounded-lg border px-4 py-3 text-sm',
        kind === 'error'
          ? 'border-red-200 bg-red-50 text-red-800'
          : 'border-slate-200 bg-white text-slate-600',
      )}
    >
      {children}
    </div>
  )
}
