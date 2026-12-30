// Why this file: it is the only file that talks to the backend.

import type { DocumentDetail, DocumentFiles, DocumentSummary, PdfLink } from './types'

/** An error with a message we can show to the user. */
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/** Sends one request to the backend and returns its answer. */
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, init)
  } catch {
    throw new ApiError(0, "Can't reach the server. Is `make dev` running?")
  }
  if (!response.ok) throw new ApiError(response.status, await readError(response))
  return (await response.json()) as T
}

/** The backend sends errors as {"detail": "Readable message"}. */
async function readError(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { detail?: unknown }
    if (typeof body.detail === 'string') return body.detail
  } catch {
    // The answer was not JSON, so use the general message below.
  }
  return `Something went wrong (error ${response.status}). Is the backend running?`
}

// One function for each backend address. Pages use these and never call fetch() themselves.

export function listDocuments() {
  return request<DocumentSummary[]>('/documents')
}

export function getDocument(id: string) {
  return request<DocumentDetail>(`/documents/${encodeURIComponent(id)}`)
}

export function getPdfLink(id: string) {
  return request<PdfLink>(`/documents/${encodeURIComponent(id)}/pdf-url`)
}

export function getDocumentFiles(id: string) {
  return request<DocumentFiles>(`/documents/${encodeURIComponent(id)}/files`)
}

export function uploadDocument(file: File) {
  const form = new FormData()
  form.append('file', file)
  return request<DocumentSummary>('/documents', { method: 'POST', body: form })
}
