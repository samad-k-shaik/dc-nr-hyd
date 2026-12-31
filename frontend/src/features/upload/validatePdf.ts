// Why this file: it finds a wrong file before we waste time sending it.

/** The same limit as MAX_UPLOAD_MB in the backend. */
const MAX_UPLOAD_BYTES = 20 * 1024 * 1024

/**
 * A quick check before we send the file. Returns a message, or null if the file looks fine.
 * The backend checks again, because it also looks inside the file.
 */
export function validatePdf(file: Pick<File, 'name' | 'size'>): string | null {
  if (!file.name.toLowerCase().endsWith('.pdf')) return 'This file is not a PDF.'
  if (file.size === 0) return 'This file is empty.'
  if (file.size > MAX_UPLOAD_BYTES) return 'This file is too big. The limit is 20 MB.'
  return null
}
