import { rule, headings } from './shared'
export default rule('heading-order', '1.3.1', 'moderate', 'likely', (doc, emit) => {
  let previous = 0,
    top = false
  for (const el of headings(doc)) {
    const level = Number(el.localName[1])
    if (level === 1 && top) emit(el, 'extra', {}, 'needs-review')
    if (level > previous + 1)
      emit(el, 'heading', { from: previous ? 'h' + previous : 'the page start', to: el.localName })
    top ||= level === 1
    previous = level
  }
})
