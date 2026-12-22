import { test, expect, type Page } from '@playwright/test'
import { ready } from './helpers'
import { createRequire } from 'node:module'
const requireNode = createRequire(import.meta.url)
async function check(page: Page) {
  await page.addScriptTag({ path: requireNode.resolve('axe-core/axe.min.js') })
  const issues = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: typeof import('axe-core') }).axe
    const r = await axe.run(document, { iframes: false })
    return r.violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])])
  })
  expect(issues).toEqual([])
}
test.beforeEach(async ({ page }) => ready(page))
for (const state of [
  'summary',
  'open finding',
  'manual',
  'compare',
  'paste',
  'file',
  'export',
  'guide',
  'clean',
])
  test('axe on ' + state, async ({ page }) => {
    if (state === 'open finding') await page.locator('.row').first().click()
    if (state === 'manual') await page.locator('.tabs button').nth(1).click()
    if (state === 'compare') {
      await page.locator('.tabs button').last().click()
      await page.locator('.candidate .primary').click()
      await expect(page.locator('.diff')).toBeVisible()
    }
    if (state === 'paste') await page.getByText('Paste HTML').click()
    if (state === 'file') await page.getByText('Upload file').click()
    if (state === 'export') await page.locator('.export summary').click()
    if (state === 'guide') await page.getByText('Guide', { exact: true }).click()
    if (state === 'clean') {
      await page.locator('#page').selectOption('fixed-1')
      await page.locator('.primary').click()
      await expect(page.locator('.empty')).toBeVisible()
    }
    await check(page)
  })
for (const width of [640, 390, 320])
  test('reflow at ' + width + ' CSS pixels', async ({ page }) => {
    await page.setViewportSize({ width, height: 760 })
    await page.locator('.row').first().click()
    for (let i = 0; i < 3; i++) {
      if (i) await page.locator('.tabs button').nth(i).click()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
  })
test('contrast mode and reduced motion retain focus and actions', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' })
  await page.keyboard.press('Tab')
  await expect(page.locator('.skip')).toBeFocused()
  await expect(page.locator('.tabs button').first()).toHaveCSS('outline-style', 'solid')
  await expect(page.locator('.row').first()).toHaveCSS('animation-name', 'none')
})
