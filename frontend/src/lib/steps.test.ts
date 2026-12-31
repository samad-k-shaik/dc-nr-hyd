// Why this file: it checks that a step is never shown as done too early.

import { expect, it } from 'vitest'
import { STEPS, stepState } from './steps'

const states = (document: Parameters<typeof stepState>[1]) => STEPS.map((step) => stepState(step, document))

it('shows the split as running, done or failed', () => {
  expect(states({ status: 'splitting', pageCount: null }).slice(0, 2)).toEqual(['done', 'running'])
  expect(states({ status: 'splitting', pageCount: 3 }).slice(0, 2)).toEqual(['done', 'done'])
  expect(states({ status: 'failed', pageCount: null }).slice(0, 2)).toEqual(['done', 'failed'])
})

it('never shows a step as done before it is built', () => {
  STEPS.filter((step) => !step.built).forEach((step) => {
    expect(stepState(step, { status: 'completed', pageCount: 3 })).toBe('not_built')
  })
})
