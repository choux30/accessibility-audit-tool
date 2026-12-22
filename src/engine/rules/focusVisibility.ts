import { rule } from './shared'
export default rule('focus-visibility-hint', '2.4.7', 'moderate', 'needs-review', (doc, emit) => {
  const removed = (s: CSSStyleDeclaration) =>
    /^(none|0(?:px)?)(\s|$)/.test(s.outline) || s.outlineStyle === 'none' || s.outlineWidth === '0px'
  function walk(rules: CSSRuleList, owner: Element) {
    for (const r of rules) {
      if ('cssRules' in r && (r as CSSGroupingRule).cssRules)
        walk((r as CSSGroupingRule).cssRules, owner)
      if (!('selectorText' in r)) continue
      const { selectorText, style } = r as CSSStyleRule
      if (
        !removed(style) ||
        ['box-shadow', 'border', 'background', 'background-color', 'text-decoration'].some(
          (k) => style.getPropertyValue(k) && style.getPropertyValue(k) !== 'none',
        )
      )
        continue
      let el: Element | null = null
      try {
        el = doc.querySelector(selectorText.replace(/:focus(-visible|-within)?/g, '') || 'body')
      } catch {
        /* Some pseudo-elements cannot be selected. */
      }
      emit(el ?? owner, 'focus', { name: selectorText })
    }
  }
  for (const style of doc.querySelectorAll('style')) if (style.sheet) walk(style.sheet.cssRules, style)
  for (const el of doc.querySelectorAll<HTMLElement>('[style]'))
    if (removed(el.style) && !el.style.boxShadow) emit(el, 'focus', { name: el.localName })
})
