// Why this file: it checks which files we accept and refuse.

import { expect, it } from 'vitest'
import { validatePdf } from './validatePdf'

const MB = 1024 * 1024

it('accepts a PDF of up to 20 MB', () => {
  expect(validatePdf({ name: 'bundle.pdf', size: 20 * MB })).toBeNull()
  expect(validatePdf({ name: 'BUNDLE.PDF', size: 10 })).toBeNull()
})

it('explains why a file is refused', () => {
  expect(validatePdf({ name: 'notes.txt', size: 10 })).toBe('This file is not a PDF.')
  expect(validatePdf({ name: 'empty.pdf', size: 0 })).toBe('This file is empty.')
  expect(validatePdf({ name: 'big.pdf', size: 20 * MB + 1 })).toContain('too big')
})
