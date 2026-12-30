// Why this file: it turns the backend's status into words people understand.

import type { DocumentStatus, DocumentSummary } from '../../api/types'

type StatusInfo = Pick<DocumentSummary, 'status' | 'pageCount'>

const LABELS: Record<DocumentStatus, string> = {
  uploaded: 'Uploaded',
  splitting: 'Splitting pages',
  classifying: 'Classifying',
  extracting: 'Extracting',
  scoring: 'Scoring',
  needs_review: 'Needs review',
  completed: 'Completed',
  failed: 'Failed',
}

const FINAL: DocumentStatus[] = ['needs_review', 'completed', 'failed']

/**
 * The backend stops after splitting for now, so the status stays `splitting`.
 * A page count tells us the split is finished.
 * Task 05 adds the next step: delete this function then.
 */
function isSplitDone({ status, pageCount }: StatusInfo): boolean {
  return status === 'splitting' && pageCount !== null
}

/** True while the backend is still working on the document. */
export function isWorking(document: StatusInfo): boolean {
  return !FINAL.includes(document.status) && !isSplitDone(document)
}

/** The words shown to the user. */
export function statusLabel(document: StatusInfo): string {
  if (isSplitDone(document)) {
    return `Split into ${document.pageCount} ${document.pageCount === 1 ? 'page' : 'pages'}`
  }
  return LABELS[document.status]
}
