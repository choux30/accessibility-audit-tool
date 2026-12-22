import { it, expect } from 'vitest'
import { sanitize } from '../src/sandbox/sanitize'
for (const [name, markup] of Object.entries({
  script: '<script>bad()</script>',
  event: '<input onFOCUS="bad()">',
  resource: '<img src="bad">',
  frame: '<iframe srcdoc="bad"></iframe>',
  redirect: '<meta http-equiv=refresh content="0;url=bad">',
  namespaces: '<svg><title>bad</title></svg>',
  link: '<a href="javascript:bad()">Go</a>',
  value: '<input value="bad">',
  textarea: '<textarea>bad</textarea>',
  form: '<form action="bad"></form>',
  base: '<base href="bad">',
}))
  it('removes ' + name, () => expect(sanitize(markup)).not.toContain('bad'))
it('preserves link equality without destinations', () => {
  const s = sanitize('<a href="/a">A</a><a href="/a">B</a><a href="/b">C</a>')
  expect(s.match(/#link-1/g)).toHaveLength(2)
  expect(s).toContain('#link-2')
})
it('puts policy ahead of styles', () => {
  const s = sanitize('<html title="&lt;head>"><head><style>p{color:red}</style></head>')
  expect(s.indexOf('Content-Security-Policy')).toBeGreaterThan(0)
  expect(s.indexOf('Content-Security-Policy')).toBeLessThan(s.indexOf('<style>'))
})
it('caps nesting depth', () => expect(() => sanitize('<div>'.repeat(100))).toThrow())
it('caps node count', () => expect(() => sanitize('<br>'.repeat(5100))).toThrow())
