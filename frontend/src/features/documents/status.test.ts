// Why this file: it checks the status words and when to stop asking the backend.

import { describe, expect, it } from 'vitest'
import { isWorking, statusLabel } from './status'

describe('status', () => {
  it('is working until the page count is known', () => {
    expect(isWorking({ status: 'uploaded', pageCount: null })).toBe(true)
    expect(isWorking({ status: 'splitting', pageCount: null })).toBe(true)
    expect(isWorking({ status: 'splitting', pageCount: 3 })).toBe(false)
  })

  it('stops when the document failed', () => {
    expect(isWorking({ status: 'failed', pageCount: null })).toBe(false)
  })

  it('shows the number of pages after the split', () => {
    expect(statusLabel({ status: 'splitting', pageCount: 3 })).toBe('Split into 3 pages')
    expect(statusLabel({ status: 'splitting', pageCount: 1 })).toBe('Split into 1 page')
    expect(statusLabel({ status: 'splitting', pageCount: null })).toBe('Splitting pages')
  })
})
