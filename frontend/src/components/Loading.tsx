// Why this file: it shows people that they need to wait.

import { Spinner } from './Spinner'

export function Loading() {
  return (
    <p role="status" className="flex items-center gap-2 text-sm text-slate-500">
      <Spinner /> Loading…
    </p>
  )
}
