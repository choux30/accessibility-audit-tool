import { rule, name, words, visible } from './shared'
export default rule('link-purpose', '2.4.4', 'moderate', 'likely', (doc, emit) => {
  const links = [...doc.querySelectorAll('a[href]')]
    .filter(visible)
    .map((el) => ({ el, label: (name(el) || words(el)).toLowerCase(), dest: el.getAttribute('href') }))
  const targets = new Map<string, Set<string | null>>()
  for (const { label, dest } of links) {
    if (!targets.has(label)) targets.set(label, new Set())
    targets.get(label)!.add(dest)
  }
  for (const { el, label } of links) {
    if (
      /^(click here|here|read more|more|learn more|details)[.!]?$/i.test(label) ||
      /^(https?:\/\/|www\.)/.test(label)
    )
      emit(el, 'link', { name: label })
    else if (label && targets.get(label)!.size > 1) emit(el, 'link', { name: label }, 'needs-review')
  }
})
