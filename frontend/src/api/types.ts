// Why this file: it describes the data from the backend, so mistakes show up while you type.

// The data the backend sends us. It must match section 8 of docs/00-START-HERE.md.
// If you change backend/app/models/schemas.py, change this file in the same pull request.

export type DocumentStatus =
  | 'uploaded'
  | 'splitting'
  | 'classifying'
  | 'extracting'
  | 'scoring'
  | 'needs_review'
  | 'completed'
  | 'failed'

export interface DocumentSummary {
  id: string
  fileName: string
  sizeBytes: number
  status: DocumentStatus
  /** Empty (null) until the PDF is split. */
  pageCount: number | null
  /** Why it failed, or null. */
  error: string | null
  uploadedAt: string
  updatedAt: string
}

/** One document. Task 05 adds `subDocuments` here. */
export type DocumentDetail = DocumentSummary

/** Where the files of one document are stored. */
export interface DocumentFiles {
  /** `fake`: only in this computer's memory. `gcp`: in Google Cloud Storage. */
  mode: 'fake' | 'gcp'
  bucket: string
  paths: string[]
}

export interface PdfLink {
  url: string
  expiresAt: string
}
