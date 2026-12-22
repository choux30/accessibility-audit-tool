import type { Key } from '../../explain/templates'
import type { Finding } from '../schema'
import { make, type Values, type Severity, type Confidence } from '../normalize'
type Emit = (
  el: Element,
  key: Key,
  values?: Values,
  confidence?: Confidence,
  wcag?: string,
  impact?: Severity,
) => void
export function rule(
  id: string,
  criterion: string,
  severity: Severity,
  policy: Confidence,
  detect: (doc: Document, emit: Emit) => void,
) {
  return {
    id,
    criterion,
    severity,
    policy,
    run(doc: Document) {
      const out: Finding[] = []
      detect(doc, (el, key, values = {}, confidence = policy, wcag = criterion, impact = severity) =>
        out.push(make(id, el, key, wcag, impact, confidence, values)),
      )
      return out
    },
  }
}
export function visible(el: Element) {
  return (
    !el.closest('[hidden],[inert],[aria-hidden="true"]') &&
    el.getClientRects().length > 0 &&
    el.ownerDocument.defaultView!.getComputedStyle(el).visibility === 'visible'
  )
}
export function words(el?: Element | null) {
  return el?.textContent?.trim().replace(/\s+/g, ' ') ?? ''
}
export function name(el: Element) {
  const refs = el
    .getAttribute('aria-labelledby')
    ?.split(/\s+/)
    .map((id) => words(el.ownerDocument.getElementById(id)))
    .join(' ')
    .trim()
  return refs || el.getAttribute('aria-label')?.trim() || ''
}
export function headings(d: Document) {
  return [...d.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(visible)
}
