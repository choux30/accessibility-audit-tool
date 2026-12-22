import { rule } from './shared'
export default rule('duplicate-id', '4.1.1 (WCAG 2.1 only)', 'serious', 'certain', (doc, emit) => {
  const seen = new Set<string>(),
    refs = new Map<string, string[]>()
  for (const el of doc.querySelectorAll(
    '[for],[aria-labelledby],[aria-describedby],[aria-controls],[aria-owns]',
  )) {
    for (const attr of ['for', 'aria-labelledby', 'aria-describedby', 'aria-controls', 'aria-owns']) {
      for (const id of el.getAttribute(attr)?.split(/\s+/) ?? [])
        refs.set(id, [
          ...(refs.get(id) ?? []),
          el.localName + '[' + attr + ']' + (el.id ? ' (#' + el.id + ')' : ''),
        ])
    }
  }
  for (const el of doc.querySelectorAll('[id]')) {
    if (!el.id) continue
    if (seen.has(el.id))
      emit(el, 'duplicate', { name: el.id, refs: refs.get(el.id)?.join(', ') || 'links to this ID' })
    seen.add(el.id)
  }
})
