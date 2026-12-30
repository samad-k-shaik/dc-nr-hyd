// Why this file: it is the small turning icon for work in progress.

import clsx from 'clsx'
import { LoaderCircle } from 'lucide-react'

/** Loading icon. Hidden from screen readers, so put text next to it. */
export function Spinner({ className }: { className?: string }) {
  return <LoaderCircle aria-hidden className={clsx('animate-spin', className ?? 'size-4')} />
}
