import { rule, name, visible, words } from './shared'
export default rule('alt-quality', '1.1.1', 'serious', 'certain', (doc, emit) => {
  for (const img of doc.querySelectorAll('img')) {
    if (!visible(img) || name(img) || img.matches('[role="presentation"],[role="none"]')) continue
    const alt = img.getAttribute('alt')?.trim()
    if (alt === undefined && !img.title.trim()) emit(img, 'alt')
    if (!alt) continue
    if (/\.(?:png|jpe?g|gif|webp|avif|svg|bmp)$/i.test(alt)) emit(img, 'filename', { name: alt })
    else {
      const reason = /^(image|photo|picture) of\b/i.test(alt)
        ? 'starts by naming the type of picture'
        : alt.length > 150
          ? 'is over 150 characters long'
          : words(img.closest('figure')?.querySelector('figcaption')) === alt
            ? 'repeats the caption'
            : ''
      if (reason) emit(img, 'quality', { reason }, 'needs-review', undefined, 'minor')
    }
  }
})
