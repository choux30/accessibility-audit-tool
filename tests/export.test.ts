import { it, expect } from 'vitest'
import { exportReport, formats, type Format } from '../src/report/export'
import { compare } from '../src/report/compare'
import { report } from './factory'
import { Report } from '../src/engine/schema'
for (const format of Object.keys(formats) as Format[]) {
  it(format + ' contains limits and results with counts', () => {
    const r = report()
    r.manual[0].note = 'Lost focus'
    const s = exportReport(r, format).replaceAll('\\.', '.')
    expect(s).toContain(r.limits)
    expect(s).toContain('Lost focus')
    expect(s).toContain('Image has no text alternative')
    if (format === 'JSON') {
      const parsed = Report.parse(JSON.parse(s))
      expect(parsed.summary.confidence.certain).toEqual(1)
      expect(parsed.summary.total).toEqual(2)
    } else {
      expect(s).toContain('Certain 1/2')
      expect(s).toContain('Needs review 1/2')
      expect(s).toContain('Manual checks')
    }
  })
  it(format + ' includes comparison', () => {
    const a = report(),
      b = report([])
    b.label = 'Updated pictures'
    expect(exportReport(a, format, compare(a, b))).toContain('Updated pictures')
  })
  it(format + ' rejects missing limits', () =>
    expect(() => exportReport({ ...report(), limits: '' } as never, format)).toThrow(),
  )
}
it('escapes user data in HTML', () => {
  const r = report()
  r.manual[0].note = '<script>alert(0)</script>'
  const html = exportReport(r, 'HTML')
  expect(html).not.toContain('<script>')
  expect(html).toContain('&lt;script&gt;')
})
it('protects Markdown fences and inline markup', () => {
  const r = report()
  r.findings[0].snippet = '\n```\n<b>text</b>'
  r.manual[0].note = '[open](https://example.org)'
  const md = exportReport(r, 'Markdown')
  expect(md).toContain('````')
  expect(md).not.toContain('[open](')
})
