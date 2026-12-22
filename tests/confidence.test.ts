import { expect, it } from 'vitest'
import { templates } from '../src/explain/templates'
import { FindingSchema, summarize } from '../src/engine/schema'
import { finding, report } from './factory'
for (const [name, explanation] of Object.entries(templates))
  it(name + ' has a complete explanation and a changed example', () => {
    expect(FindingSchema.safeParse(finding({ explanation })).success).toBe(true)
    expect(explanation.before).not.toBe(explanation.after)
    expect(explanation.fix.length).toBeGreaterThan(20)
  })
it('review is not certain', () =>
  expect(report().summary.confidence).toEqual({ certain: 1, likely: 0, 'needs-review': 1 }))
it('manual results are independent', () => {
  const r = report()
  for (const m of r.manual) m.status = 'fail'
  expect(summarize(r.findings)).toEqual(r.summary)
  expect(r.summary.total).toBe(2)
})
