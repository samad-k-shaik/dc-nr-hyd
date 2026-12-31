// Why this file: it lists the pipeline steps. Update it when your task finishes a step.

import type { DocumentSummary } from '../api/types'

export interface Step {
  name: string
  what: string
  /** The Google service that does the work, or our own code. */
  service: string
  /** The task that builds this step. */
  task: string
  built: boolean
}

// Every step of the pipeline, in order. When your task is finished, change `built` to true
// and teach stepState() below how to see that the step is done.
export const STEPS: Step[] = [
  { name: 'Upload', what: 'Save the PDF', service: 'Cloud Storage', task: '01', built: true },
  { name: 'Split', what: 'Make one PDF per page', service: 'Our code', task: '02', built: true },
  { name: 'Classify', what: 'Find out what each page is', service: 'Document AI', task: '05', built: false },
  { name: 'Extract', what: 'Read the values', service: 'Document AI', task: '07', built: false },
  { name: 'Check vendor', what: 'Compare the printed name', service: 'Our code', task: '09', built: false },
  { name: 'Score', what: 'Is every value 85% sure?', service: 'Our code', task: '08', built: false },
  { name: 'Save values', what: 'Write the final values', service: 'BigQuery', task: '10', built: false },
]

export type StepState = 'done' | 'running' | 'failed' | 'not_built'

/** How far one document is in one step. */
export function stepState(step: Step, document: Pick<DocumentSummary, 'status' | 'pageCount'>): StepState {
  if (!step.built) return 'not_built'
  if (step.name === 'Upload') return 'done' // We only know documents that were uploaded.
  if (document.pageCount !== null) return 'done'
  return document.status === 'failed' ? 'failed' : 'running'
}
