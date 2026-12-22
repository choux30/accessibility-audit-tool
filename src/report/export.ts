import { confidences, impacts, Report, type AuditReport } from '../engine/schema'
import type { ComparisonResult } from './compare'
export const display = (v: string) =>
  v === 'needs-review'
    ? 'Needs review'
    : v === 'not-tested'
      ? 'Not tested'
      : v[0].toUpperCase() + v.slice(1)
const htmlEscape = (s: string) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
const mdEscape = (s: string) =>
  htmlEscape(s)
    .replace(/([\\`*_{}[\]()#+.!|~>-])/g, '\\$1')
    .replace(/\r?\n/g, ' ')
export const formats = { HTML: 'html', Markdown: 'md', JSON: 'json' }
export type Format = keyof typeof formats
export function exportReport(input: AuditReport, format: Format, diff?: ComparisonResult) {
  const r = Report.parse(input)
  if (format === 'JSON')
    return JSON.stringify(
      {
        ...r,
        ...(diff
          ? {
              comparison: {
                candidate: diff.candidate,
                counts: diff.counts,
                fixed: diff.fixed,
                remaining: diff.remaining,
                new: diff.new,
              },
            }
          : {}),
      },
      null,
      2,
    )
  const html = format === 'HTML',
    out: string[] = []
  function line(tag: 'h1' | 'h2' | 'h3' | 'p' | 'pre', s: string) {
    if (html) out.push('<' + tag + '>' + htmlEscape(s) + '</' + tag + '>')
    else if (tag === 'pre') {
      const fence = '`'.repeat(Math.max(3, ...(s.match(/`+/g) ?? []).map((v) => v.length + 1)))
      out.push(fence + '\n' + s + '\n' + fence)
    } else out.push((tag === 'p' ? '' : '#'.repeat(Number(tag[1])) + ' ') + mdEscape(s))
  }
  line('h1', 'Clearpath | ' + r.label)
  line('p', r.limits)
  line(
    'p',
    r.timestamp +
      ' · Clearpath ' +
      r.toolVersion +
      ' · axe-core ' +
      r.axeVersion +
      ' · Registry ' +
      r.registryVersion +
      ' · ' +
      r.checksRun +
      ' checks run',
  )
  line(
    'p',
    'Static preview at 900 × 660. Scripts and external resources were blocked. Review the original page.',
  )
  if (r.incomplete.length) line('p', 'Partial checks requiring review · ' + r.incomplete.join(', '))
  const n = r.findings.length
  line('h2', 'Automated findings (' + n + ')')
  line(
    'p',
    'Impact · ' + impacts.map((k) => display(k) + ' ' + r.summary.impact[k] + '/' + n).join(' · '),
  )
  line(
    'p',
    'Confidence · ' +
      confidences.map((k) => display(k) + ' ' + r.summary.confidence[k] + '/' + n).join(' · '),
  )
  if (r.outline.length) line('p', 'Heading outline · ' + r.outline.join(' / '))
  for (const f of r.findings) {
    const e = f.explanation
    line('h3', e.title)
    line(
      'p',
      [
        f.ruleId,
        'WCAG ' + f.wcag.join(', '),
        display(f.impact),
        display(f.confidence),
        f.engines.join(' + '),
      ].join(' · '),
    )
    line('pre', f.selector + '\n' + f.snippet)
    line('p', e.what + ' ' + e.who)
    line('p', e.fix)
    line('p', 'Before')
    line('pre', e.before)
    line('p', 'After')
    line('pre', e.after)
  }
  line(
    'h2',
    'Manual checks (' +
      r.manual.filter((m) => m.status !== 'not-tested').length +
      '/' +
      r.manual.length +
      ' tested)',
  )
  for (const m of r.manual) {
    line('h3', m.title + ' · ' + display(m.status))
    line('p', m.instructions)
    if (m.note) line('p', m.note)
  }
  if (diff) {
    const c = diff.candidate
    line('h2', 'Comparison with ' + c.label)
    line(
      'p',
      c.timestamp +
        ' · Clearpath ' +
        c.toolVersion +
        ' · axe-core ' +
        c.axeVersion +
        ' · Registry ' +
        c.registryVersion,
    )
    if (c.incomplete.length) line('p', 'Partial candidate checks · ' + c.incomplete.join(', '))
    for (const k of ['fixed', 'remaining', 'new'] as const) {
      line('h3', display(k) + ' (' + diff.counts[k] + ')')
      for (const f of diff[k])
        line(
          'p',
          f.explanation.title + ' · ' + f.ruleId + ' · ' + f.selector + ' · ' + display(f.confidence),
        )
    }
  }
  return (
    (html
      ? '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Clearpath audit report</title><style>body{margin:auto;padding:4%;max-width:840px;color:#182b36;font:17px/1.55 system-ui;overflow-wrap:anywhere}h1,h2{color:#075950;border-bottom:2px solid;padding-bottom:8px}pre{padding:12px;background:#eff5f4;white-space:pre-wrap;break-inside:avoid}h1,h2,h3{break-after:avoid}</style><body>'
      : '') +
    out.join('\n\n') +
    (html ? '</body></html>' : '')
  )
}
export function download(r: AuditReport, format: Format, diff?: ComparisonResult) {
  const blob = new Blob([exportReport(r, format, diff)], {
    type:
      { HTML: 'text/html', Markdown: 'text/markdown', JSON: 'application/json' }[format] +
      ';charset=utf-8',
  })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'clearpath-report.' + formats[format]
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 15000)
}
