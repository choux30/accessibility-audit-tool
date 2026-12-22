import { rule } from './shared'
export default rule('page-language-title', '3.1.1', 'serious', 'certain', (doc, emit) => {
  if (!doc.documentElement.lang.trim()) emit(doc.documentElement, 'lang')
  if (!doc.title.trim()) emit(doc.documentElement, 'title', { reason: 'no title' }, 'certain', '2.4.2')
  else if (/^(home|untitled|document|new page)$/i.test(doc.title.trim()))
    emit(doc.documentElement, 'title', { reason: 'a generic title' }, 'likely', '2.4.2', 'minor')
})
