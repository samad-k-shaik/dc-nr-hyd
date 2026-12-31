// Why this file: it holds the made-up values, away from the real code.

// A made-up example, the same as in section 2 of docs/00-START-HERE.md.
// Nothing here comes from Document AI.

/** Below 0.85 is unsure. Exactly 0.85 is sure. */
export const SURE = 0.85

export function isSure(confidence: number): boolean {
  return confidence >= SURE
}

export const PAGES = [
  { page: 1, label: 'celestra_invoice', confidence: 0.97 },
  { page: 2, label: 'celestra_packinglist', confidence: 0.95 },
  { page: 3, label: 'celestra_waybill', confidence: 0.93 },
]

export interface ExampleField {
  key: string
  label: string
  value: string
  confidence: number
  /** Where the value is on the page: 0 to 1, from the top-left corner. */
  box: { x: number; y: number; width: number; height: number }
}

export const FIELDS: ExampleField[] = [
  { key: 'vendor_name', label: 'Vendor', value: 'Celestra', confidence: 0.98, box: { x: 0.08, y: 0.06, width: 0.32, height: 0.08 } },
  { key: 'invoice_number', label: 'Invoice number', value: 'INV-0001', confidence: 0.96, box: { x: 0.5, y: 0.26, width: 0.32, height: 0.07 } },
  { key: 'invoice_date', label: 'Invoice date', value: '01-01-2026', confidence: 0.94, box: { x: 0.5, y: 0.36, width: 0.32, height: 0.07 } },
  { key: 'grand_total', label: 'Grand total', value: '1,20,500.00', confidence: 0.71, box: { x: 0.5, y: 0.78, width: 0.36, height: 0.07 } },
]
