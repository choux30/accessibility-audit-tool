import { test, expect } from '@playwright/test'
import { getReport, paste, ready } from './helpers'
const cases = [
  ['heading-order', '<h3>Day</h3>', '<h2>Day</h2>', 'likely'],
  ['link-purpose', '<a href="/a">Click here</a>', '<a href="/a">Find a bus</a>', 'likely'],
  ['alt-quality', '<img alt="sun.JPG">', '<img alt="">', 'certain'],
  [
    'alt-quality',
    '<img alt="Image of a dog">',
    '<img alt="Guide dog waiting at a curb">',
    'needs-review',
  ],
  ['alt-quality', '<img alt="' + 'a'.repeat(151) + '">', '<img alt="A short caption">', 'needs-review'],
  ['alt-quality', '<img width="32" height="32">', '<img alt="" width="32" height="32">', 'certain'],
  [
    'landmark-structure',
    '<nav>One</nav><nav>Two</nav>',
    '<nav aria-label="Topics">One</nav><nav aria-label="Store">Two</nav>',
    'needs-review',
  ],
  [
    'positive-tabindex',
    '<button tabindex="1">Find</button>',
    '<button tabindex="0">Find</button>',
    'likely',
  ],
  ['duplicate-id', '<p id="d">A</p><p id="d">B</p>', '<p id="d">A</p><p id="e">B</p>', 'certain'],
  ['page-language-title', '<title>Untitled</title>', '<title>Bus schedule</title>', 'likely'],
  [
    'form-labels',
    '<input placeholder="Time">',
    '<label>Time<input placeholder="Time"></label>',
    'certain',
  ],
  [
    'form-labels',
    '<label style="color:red">Time<input required></label>',
    '<label>Time (required)<input required></label>',
    'needs-review',
  ],
  [
    'target-size',
    '<button style="width:23px;height:24px;padding:0">A</button>',
    '<button style="width:24px;height:24px;padding:0">A</button>',
    'likely',
  ],
  [
    'focus-visibility-hint',
    '<style>button:focus{outline:0}</style><button>A</button>',
    '<style>button:focus{outline:3px solid blue}</style><button>A</button>',
    'needs-review',
  ],
]
for (const [index, [rule, bad, good, confidence]] of cases.entries())
  test(rule + ' detector and near miss ' + index, async ({ page }) => {
    await ready(page)
    for (const content of [bad, good]) {
      const isTitle = rule === 'page-language-title'
      await paste(
        page,
        '<!doctype html><html lang="en"><head>' +
          (isTitle ? content : '<title>Bus schedule</title>') +
          '</head><body><main><h1>Bus schedule</h1>' +
          (isTitle ? '' : content) +
          '</main></body></html>',
      )
      await expect(page.locator('.reportTitle h2')).toBeFocused()
      const hits = (await getReport(page)).findings.filter((f) => f.ruleId === rule)
      if (content === bad) expect(hits.map((f) => f.confidence)).toContain(confidence)
      else expect(hits).toHaveLength(0)
    }
  })
