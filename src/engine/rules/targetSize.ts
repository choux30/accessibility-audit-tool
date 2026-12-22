import { rule, visible } from './shared'
export default rule('target-size', '2.5.8 (WCAG 2.2)', 'moderate', 'likely', (doc, emit) => {
  for (const el of doc.querySelectorAll(
    'a[href],button,input,select,textarea,summary,[role="button"],[role="link"]',
  )) {
    if (
      !visible(el) ||
      el.matches(':disabled') ||
      (el.matches('a') &&
        el.closest('p,li,blockquote') &&
        doc.defaultView!.getComputedStyle(el).display === 'inline')
    )
      continue
    const { width, height } = el.getBoundingClientRect()
    if (width < 24 || height < 24)
      emit(el, 'target', { width: +width.toFixed(1), height: +height.toFixed(1) })
  }
})
