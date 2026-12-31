// Why this file: it lists what we store and where. Update it when your task stores something new.

export interface Place {
  data: string
  /** Where the data belongs in the finished application. */
  service: string
  /** The folder or table. `{id}` is the document's id. */
  location: string
  /** The start of the file paths, for places that hold files. */
  folder?: string
  task: string
  built: boolean
  /** Said when the data is somewhere else for now. */
  now?: string
}

const MAIN = 'Cloud Storage, main bucket'
const REVIEW = 'Cloud Storage, revalidation bucket'

// Everything we store, and where. The same list as section 7 of docs/00-START-HERE.md.
// When your task is finished, change `built` to true.
export const PLACES: Place[] = [
  { data: 'Uploaded PDF', service: MAIN, location: 'originals/{id}/{file name}', folder: 'originals/', task: '01', built: true },
  { data: 'Single pages', service: MAIN, location: 'splits/{id}/page-0001.pdf', folder: 'splits/', task: '02', built: true },
  {
    data: 'Status and details',
    service: 'Firestore',
    location: 'One record per document',
    task: '12',
    built: false,
    now: "In the app's memory for now. It is lost when the app stops.",
  },
  { data: 'Sorted pages', service: MAIN, location: 'classified/{vendor}_{type}/{id}/page-0001.pdf', task: '05', built: false },
  { data: 'Values that were read', service: MAIN, location: 'results/{id}/extraction.json', task: '07', built: false },
  { data: 'Pages with an unsure label', service: REVIEW, location: 'classifier/{id}/page-0001.pdf', task: '05', built: false },
  { data: 'Pages with unsure values', service: REVIEW, location: 'extractor/{vendor}_{type}/{id}/page-0001.pdf', task: '08', built: false },
  { data: 'Final values', service: 'BigQuery', location: 'Written when everything is sure or approved', task: '10', built: false },
]
