// Why this file: it checks that the example follows the real 85% rule.

import { expect, it } from 'vitest'
import { isSure } from './example'

it('follows the 85% rule: exactly 85% is sure', () => {
  expect(isSure(0.85)).toBe(true)
  expect(isSure(0.849)).toBe(false)
})
