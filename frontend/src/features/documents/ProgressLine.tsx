// Why this file: it shows how far a document is.

import clsx from 'clsx'
import type { DocumentSummary } from '../../api/types'
import { Card } from '../../components/Card'
import { NotBuilt } from '../../components/NotBuilt'
import { Spinner } from '../../components/Spinner'
import { STEPS, stepState, type StepState } from '../../lib/steps'

const BOX: Record<StepState, string> = {
  done: 'border-emerald-300 bg-emerald-50',
  running: 'border-sky-300 bg-sky-50',
  failed: 'border-red-300 bg-red-50',
  not_built: 'border-dashed border-slate-300',
}

/** Every step of the pipeline, and how far this document is. */
export function ProgressLine({ document }: { document: DocumentSummary }) {
  return (
    <Card title="Progress">
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {STEPS.map((step, index) => {
          const state = stepState(step, document)
          return (
            <li key={step.name} className={clsx('rounded-lg border p-3 text-sm', BOX[state])}>
              <p className="font-medium">
                {index + 1}. {step.name}
              </p>
              <p className="mb-2 text-xs text-slate-600">{step.service}</p>
              {state === 'done' && <span className="text-xs font-medium text-emerald-700">✓ Done</span>}
              {state === 'failed' && <span className="text-xs font-medium text-red-700">✕ Failed</span>}
              {state === 'running' && (
                <span className="flex items-center gap-1 text-xs font-medium text-sky-700">
                  <Spinner className="size-3" /> Running
                </span>
              )}
              {state === 'not_built' && <NotBuilt task={step.task} />}
            </li>
          )
        })}
      </ol>
    </Card>
  )
}
