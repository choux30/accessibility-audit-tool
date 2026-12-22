import { readFileSync, writeFileSync } from 'node:fs'
const file = 'dist/index.html'
const deps = [
  'react',
  'react-dom',
  'scheduler',
  'axe-core',
  'parse5',
  'entities',
  'lucide-react',
  '@fontsource-variable/inter',
  'zod',
]
const parts = deps.map((name) => {
  const root = 'node_modules/' + name + '/'
  const version = JSON.parse(readFileSync(root + 'package.json', 'utf8')).version
  const license = readFileSync(root + 'LICENSE', 'utf8')
  if (name !== 'axe-core') return name + ' ' + version + '\n' + license
  const axeNotice = readFileSync(root + 'axe.min.js', 'utf8').split('*/')[0] + '*/'
  return [
    axeNotice,
    'axe-core ' + version + ' source https://github.com/dequelabs/axe-core/tree/v' + version,
    license,
    readFileSync(root + 'LICENSE-3RD-PARTY.txt', 'utf8'),
  ].join('\n')
})
const notices = parts.join('\n\n')
writeFileSync('docs/third-party-notices.txt', notices)
const data = notices.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const html = readFileSync(file, 'utf8')
writeFileSync(
  file,
  html.replace('</body>', () => '<template id="third-party-notices">' + data + '</template></body>'),
)
