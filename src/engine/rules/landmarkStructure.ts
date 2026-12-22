import { rule, visible, name, words } from './shared'
export default rule('landmark-structure', '1.3.1', 'moderate', 'likely', (doc, emit) => {
  if (![...doc.querySelectorAll('main,[role="main"]')].some(visible))
    emit(doc.body, 'main', {}, 'likely', '2.4.1')
  const nav = [...doc.querySelectorAll('nav,[role="navigation"]')].filter((n) => visible(n) && !name(n))
  if (nav.length > 1) nav.forEach((n) => emit(n, 'nav', {}, 'needs-review'))
  for (const el of doc.body.children) {
    if (
      visible(el) &&
      words(el) &&
      !el.matches(
        'header,footer,main,aside,nav,search,[role="banner"],[role="main"],[role="contentinfo"],[role="navigation"],[role="complementary"],[role="search"]',
      ) &&
      !el.querySelector('main,header,nav,footer,[role="main"]') &&
      !el.matches('a[href]')
    )
      emit(el, 'outside', {}, 'needs-review')
  }
})
