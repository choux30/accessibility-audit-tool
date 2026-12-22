import { rule } from './shared'
export default rule('positive-tabindex', '2.4.3', 'moderate', 'likely', (doc, emit) => {
  for (const el of doc.querySelectorAll<HTMLElement>('[tabindex]'))
    if (el.tabIndex > 0) emit(el, 'tab', { value: el.tabIndex })
})
