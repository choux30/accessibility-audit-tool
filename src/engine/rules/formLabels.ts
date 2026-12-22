import { rule, visible, name, words } from './shared'
export default rule('form-labels', '1.3.1', 'serious', 'certain', (doc, emit) => {
  for (const field of doc.querySelectorAll<HTMLInputElement>('input,textarea,select')) {
    if (!visible(field) || /^(button|image|submit|reset|hidden)$/.test(field.type)) continue
    const label = [...(field.labels ?? [])].map(words).join(' ').trim()
    const previous = field.previousElementSibling
    if (!label && !name(field) && !field.title.trim()) {
      const detached = previous?.matches('label') && !previous.querySelector('input,textarea,select')
      emit(field, 'label', {
        reason: detached
          ? 'a nearby label that is not linked to it'
          : field.placeholder
            ? 'only a placeholder as a hint'
            : 'no linked label',
      })
    }
    const cue = field.labels?.[0]
    if (
      !/required|mandatory/i.test(label) &&
      (/\*/.test(label) ||
        ((field.required || field.getAttribute('aria-required') === 'true') &&
          cue &&
          doc.defaultView!.getComputedStyle(cue).color !==
            doc.defaultView!.getComputedStyle(doc.body).color))
    )
      emit(field, 'required', {}, 'needs-review', '3.3.2', 'moderate')
  }
})
