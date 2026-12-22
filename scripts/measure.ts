import { chromium } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { getReport } from '../e2e/helpers'
import type { FixtureCase } from '../src/engine/schema'
import { registry } from '../src/engine/rules/registry'
const fixtures: FixtureCase[] = JSON.parse(readFileSync('src/samples/manifest.json', 'utf8'))
const totals = new Map<string, { hit: number; reported: number; seeded: number }>()
function row(rule: string) {
  if (!totals.has(rule)) totals.set(rule, { hit: 0, reported: 0, seeded: 0 })
  return totals.get(rule)!
}
const failures: string[] = []
const browser = await chromium.launch()
let version = ''
try {
  const page = await browser.newPage()
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  await page.locator('.total').waitFor()
  const ids = await page
    .locator('#page option')
    .evaluateAll((opts) => opts.map((o) => (o as HTMLOptionElement).value))
  if (
    ids.length !== 12 ||
    fixtures.length !== 12 ||
    new Set(fixtures.map((f) => f.page)).size !== 12 ||
    ids.some((id) => !fixtures.some((f) => f.page === id))
  )
    throw Error('Expected exactly twelve labeled samples')
  for (const fixture of fixtures) {
    await page.locator('#page').selectOption(fixture.page)
    const label = await page.locator('#page option:checked').innerText()
    await page.getByRole('button', { name: 'Run audit' }).click()
    await page.waitForFunction(
      () => document.activeElement === document.querySelector('.reportTitle h2'),
    )
    const result = await getReport(page)
    if (result.label !== label) throw Error('Unexpected page ' + result.label)
    version = result.axeVersion
    const expected = fixture.seeded.map((seed) => JSON.stringify(seed))
    for (const [rule] of fixture.seeded) row(rule).seeded++
    for (const f of result.findings) {
      const key = JSON.stringify([f.ruleId, f.selector, f.confidence])
      const index = expected.indexOf(key)
      row(f.ruleId).reported++
      if (index < 0) failures.push(fixture.page + ' unexpected ' + key)
      else {
        expected.splice(index, 1)
        row(f.ruleId).hit++
      }
    }
    expected.forEach((k) => failures.push(fixture.page + ' missed ' + k))
    console.log(fixture.page, result.findings.length, 'reported /', fixture.seeded.length, 'seeded')
  }
} finally {
  await browser.close()
}
for (const r of registry) if (!row(r.id).seeded) failures.push('Missing coverage for ' + r.id)
const table = [
  '| Rule | Precision (matched / reported) | Recall (matched / seeded) |',
  '| --- | ---: | ---: |',
  ...[...totals]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(
      ([id, t]) => '| ' + id + ' | ' + t.hit + '/' + t.reported + ' | ' + t.hit + '/' + t.seeded + ' |',
    ),
].join('\n')
console.log(table)
if (failures.length) throw Error(failures.join('\n'))
writeFileSync(
  'docs/measurement.md',
  '# Fixture results\n\nChromium with axe-core ' +
    version +
    '. These 12 author-written pages check mechanics only. They cannot establish field accuracy. A match requires rule, selector and confidence. All three near misses and all three fixed pages returned zero findings. Rules with no seeded positives have no recall estimate.\n\n' +
    table +
    '\n',
)
