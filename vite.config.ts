import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
// Bind the vendored axe code to the audited window at build time. No eval or
// injection of scripts into the sandbox, even for trusted fixtures.
const requireNode = createRequire(import.meta.url)
export default defineConfig({
  base: './',
  plugins: [
    {
      name: 'axe-for-frame',
      resolveId(id) {
        if (id === 'virtual:axe-frame') return '\0axe-frame.js'
      },
      load(id) {
        if (id === '\0axe-frame.js') {
          const source = readFileSync(requireNode.resolve('axe-core/axe.min.js'), 'utf8')
          return (
            'export default function createAxe(window){const module={exports:{}};\n' +
            source +
            '\nreturn module.exports;}'
          )
        }
      },
    },
    viteSingleFile(),
  ],
  build: { target: 'es2022' },
})
