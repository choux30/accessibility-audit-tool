import { expect, it } from 'vitest'
import { compare } from '../src/report/compare'
import { report, finding } from './factory'
it('self comparison', () =>
  expect(compare(report(), report()).counts).toEqual({ fixed: 0, remaining: 2, new: 0 }))
it('modified selector is new', () =>
  expect(compare(report(), report([finding({ selector: '#new' })])).counts).toEqual({
    fixed: 2,
    remaining: 0,
    new: 1,
  }))
it('impact changes alone preserve identity', () =>
  expect(compare(report(), report([finding({ impact: 'minor' })])).counts).toEqual({
    fixed: 1,
    remaining: 1,
    new: 0,
  }))
it('empty comparison', () =>
  expect(compare(report([]), report([])).counts).toEqual({ fixed: 0, remaining: 0, new: 0 }))
