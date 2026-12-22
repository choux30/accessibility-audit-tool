import { it, expect } from 'vitest'
import { normalize } from '../src/engine/normalize'
import { FindingSchema, Report, Input, maxBytes } from '../src/engine/schema'
import { finding, report } from './factory'
it('merges engines', () => {
  const items = normalize([finding(), finding({ engines: ['axe'] })])
  expect(items).toHaveLength(1)
  expect(items[0].engines).toEqual(['custom', 'axe'])
})
it('preserves separate page criteria', () =>
  expect(normalize([finding(), finding({ wcag: ['2.4.2'] })])).toHaveLength(2))
it('sorts impact then confidence then stable ID', () => {
  const a = finding({ impact: 'critical', id: '3' }),
    b = finding({ confidence: 'needs-review', id: '2', selector: '#b' }),
    c = finding({ selector: '#c' })
  expect(normalize([b, a, c])).toEqual([a, c, b])
  expect(normalize([a, c, b])).toEqual(normalize([b, a, c]))
})
for (const field of Object.keys(finding()))
  it('reject missing ' + field, () =>
    expect(FindingSchema.safeParse({ ...finding(), [field]: undefined }).success).toBe(false),
  )
for (const field of Object.keys(finding().explanation))
  it('reject blank ' + field, () =>
    expect(
      FindingSchema.safeParse({ ...finding(), explanation: { ...finding().explanation, [field]: ' ' } })
        .success,
    ).toBe(false),
  )
it('reject forged totals', () => {
  const r = report()
  r.summary.confidence.certain = 2
  expect(Report.safeParse(r).success).toBe(false)
})
it('reject duplicate IDs on import', () =>
  expect(Report.safeParse(report([finding(), finding()])).success).toBe(false))
it('reject oversized multibyte markup', () =>
  expect(
    Input.safeParse({
      kind: 'paste',
      label: 'page',
      html: 'é'.repeat(maxBytes / 2 + 1),
      receivedAt: new Date().toISOString(),
    }).success,
  ).toBe(false))
