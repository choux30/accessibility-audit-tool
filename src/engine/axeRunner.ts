import createAxe from 'virtual:axe-frame'
import { make, normalize, type Severity, type Values } from './normalize'
import { registry, registryVersion } from './rules/registry'
import { headings, words } from './rules/shared'
import { Report, limits, version, freshManual, summarize, type Finding } from './schema'
import type { Key } from '../explain/templates'
export const enabled: Record<string, [Key, string, Severity, string?]> = {
  'color-contrast': ['contrast', '1.4.3', 'serious'],
  'aria-roles': ['role', '4.1.2', 'critical'],
  'aria-valid-attr': ['aria', '4.1.2', 'critical'],
  'aria-valid-attr-value': ['value', '4.1.2', 'critical'],
  'aria-required-attr': ['state', '4.1.2', 'critical'],
  'button-name': ['button', '4.1.2', 'critical'],
  'link-name': ['emptyLink', '2.4.4', 'serious', 'link-purpose'],
  'image-alt': ['alt', '1.1.1', 'critical', 'alt-quality'],
  label: ['label', '1.3.1', 'serious', 'form-labels'],
  'select-name': ['label', '1.3.1', 'serious', 'form-labels'],
  'html-has-lang': ['lang', '3.1.1', 'serious', 'page-language-title'],
  'html-lang-valid': ['languageCode', '3.1.1', 'serious'],
  'document-title': ['title', '2.4.2', 'serious', 'page-language-title'],
}
export async function audit(frame: HTMLIFrameElement, label: string) {
  const doc = frame.contentDocument!,
    axe = createAxe(frame.contentWindow!)
  const raw = await axe.run(doc, {
    runOnly: { type: 'rule', values: Object.keys(enabled) },
    elementRef: true,
    iframes: false,
    preload: false,
  })
  const results: Finding[] = registry.flatMap((r) => r.run(doc))
  for (const v of raw.violations) {
    const [key, criterion, impact, ruleId = v.id] = enabled[v.id]
    for (const n of v.nodes) {
      const el = n.element
      if (!el) throw Error('Could not locate the audited element.')
      const values: Values = {}
      if (key === 'contrast') {
        const data = n.any[0]?.data
        values.ratio = (data?.contrastRatio ?? '?') + ':1'
        values.expected = data?.expectedContrastRatio ?? 'a higher ratio'
        if (data?.fgColor) values.foreground = data.fgColor
        if (data?.bgColor) values.background = data.bgColor
      }
      if (key === 'label' || key === 'title')
        values.reason = key === 'label' ? 'no linked label' : 'no title'
      results.push(make(ruleId, el, key, criterion, impact, 'certain', values, 'axe'))
    }
  }
  const findings = normalize(results)
  return Report.parse({
    toolVersion: version,
    axeVersion: axe.version,
    registryVersion,
    label,
    timestamp: new Date().toISOString(),
    findings,
    manual: freshManual(),
    summary: summarize(findings),
    limits,
    checksRun: registry.length + Object.keys(enabled).length,
    incomplete: raw.incomplete.map((v) => v.id),
    outline: headings(doc).map((h) => h.localName + ' · ' + words(h).slice(0, 100)),
  })
}
