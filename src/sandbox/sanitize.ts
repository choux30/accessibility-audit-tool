import { parse, parseFragment, serialize, type DefaultTreeAdapterMap } from 'parse5'
type Parent = DefaultTreeAdapterMap['parentNode']
const allowed = new Set(
  'html head title style body main article section nav aside header footer address figure figcaption blockquote p h1 h2 h3 h4 h5 h6 hr pre div span br wbr ol ul li dl dt dd em strong b i small mark abbr time sub sup code samp kbd cite q u s del ins bdi bdo ruby rt rp a img table colgroup col caption thead tbody tfoot tr th td form fieldset legend label input select optgroup option textarea button output meter progress details summary dialog search menu'.split(
    ' ',
  ),
)
const attributes = new Set(
  'class id role lang dir title hidden inert tabindex style alt type name placeholder for required disabled checked selected readonly multiple size rows cols width height colspan rowspan scope headers open value min max step maxlength pattern autocomplete'.split(
    ' ',
  ),
)
const policy =
  "default-src 'none'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'; object-src 'none'"
export function sanitize(html: string) {
  // Tokenize outside the browser DOM so even speculative resource loads are impossible.
  const doc = parse(html),
    links = new Map<string, string>()
  let nodes = 0
  function visit(root: Parent, depth: number) {
    if (depth > 75) throw Error('Use a shorter section with less nesting.')
    root.childNodes = root.childNodes.filter((node) => {
      if (++nodes > 5000) throw Error('Use a smaller section (up to 5,000 nodes).')
      if (!('tagName' in node)) return node.nodeName === '#text'
      if (node.namespaceURI !== 'http://www.w3.org/1999/xhtml' || !allowed.has(node.tagName))
        return false
      node.attrs = node.attrs.filter((a) => {
        if (a.name === 'href' && node.tagName === 'a') {
          if (!links.has(a.value)) links.set(a.value, '#link-' + (links.size + 1))
          a.value = links.get(a.value)!
          return true
        }
        if (
          a.name === 'value' &&
          node.tagName === 'input' &&
          !node.attrs.some((b) => b.name === 'type' && /^(button|submit|reset)$/i.test(b.value))
        )
          return false
        return (
          (attributes.has(a.name) || /^aria-[a-z-]+$/.test(a.name)) && !/javascript\s*:/i.test(a.value)
        )
      })
      if (node.tagName === 'textarea') node.childNodes = []
      visit(node, depth + 1)
      if (node.tagName === 'head') {
        const meta = parseFragment(
          '<meta http-equiv="Content-Security-Policy" content="' +
            policy +
            '"><meta name="referrer" content="no-referrer">',
        )
        node.childNodes.unshift(...meta.childNodes)
        const freeze = parseFragment(
          '<style>*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}</style>',
        )
        node.childNodes.push(...freeze.childNodes)
      }
      return true
    }) as typeof root.childNodes
  }
  visit(doc, 0)
  return '<!doctype html>' + serialize(doc)
}
export function snippet(el: Element) {
  const attrs = [
    'id',
    'role',
    'type',
    'for',
    'alt',
    'tabindex',
    'aria-label',
    'aria-labelledby',
    'aria-describedby',
    'lang',
    'required',
    'placeholder',
  ]
  let s = '<' + el.localName
  for (const key of attrs) {
    const v = el.getAttribute(key)
    if (v !== null && !/javascript\s*:|[<>]|\bon\w+\s*=/i.test(v))
      s += ' ' + key + '="' + v.replaceAll('"', '&quot;') + '"'
  }
  return (s + '>').slice(0, 240)
}
