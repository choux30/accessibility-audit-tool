import { confidences, impacts, FindingSchema, type Finding } from './schema'
import { explain, type Key } from '../explain/templates'
import { snippet } from '../sandbox/sanitize'
export type Severity = Finding['impact']
export type Confidence = Finding['confidence']
export type Values = Finding['measured']
export function selector(el: Element): string {
  const path: string[] = []
  let cursor: Element | null = el
  while (cursor) {
    if (
      cursor.id &&
      cursor.id.length < 100 &&
      /^[a-zA-Z][\w-]*$/.test(cursor.id) &&
      el.ownerDocument.querySelectorAll('#' + cursor.id).length === 1
    ) {
      path.unshift('#' + cursor.id)
      break
    }
    const parent: Element | null = cursor.parentElement
    const name: string = cursor.localName
    const siblings: Element[] = parent
      ? Array.from(parent.children).filter((s) => s.localName === name)
      : []
    path.unshift(
      name + (siblings.length > 1 ? ':nth-of-type(' + (siblings.indexOf(cursor) + 1) + ')' : ''),
    )
    cursor = parent
  }
  return path.join(' > ')
}
export function make(
  ruleId: string,
  el: Element,
  key: Key,
  criterion: string,
  impact: Severity,
  confidence: Confidence,
  values: Values = {},
  engine: 'custom' | 'axe' = 'custom',
): Finding {
  const path = selector(el),
    measured = {
      tag:
        ({ a: 'link', small: 'small text', h1: 'main heading', img: 'image' } as Record<string, string>)[
          el.localName
        ] ?? el.localName,
      ...values,
    }
  return FindingSchema.parse({
    id: JSON.stringify([ruleId, path, criterion]),
    ruleId,
    selector: path,
    engines: [engine],
    wcag: [criterion],
    impact,
    confidence,
    measured,
    snippet: snippet(el),
    explanation: explain(key, measured),
  })
}
export function normalize(items: Finding[]) {
  const seen = new Map<string, Finding>()
  for (const item of items) {
    const key = JSON.stringify([item.selector, item.wcag])
    const prior = seen.get(key)
    if (prior && prior.ruleId !== item.ruleId && prior.engines[0] === item.engines[0]) {
      seen.set(item.id, item)
      continue
    }
    const winner =
      prior && confidences.indexOf(prior.confidence) <= confidences.indexOf(item.confidence)
        ? prior
        : item
    seen.set(key, { ...winner, engines: [...new Set([...(prior?.engines ?? []), ...item.engines])] })
  }
  return [...seen.values()].sort(
    (a, b) =>
      impacts.indexOf(a.impact) - impacts.indexOf(b.impact) ||
      confidences.indexOf(a.confidence) - confidences.indexOf(b.confidence) ||
      (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  )
}
