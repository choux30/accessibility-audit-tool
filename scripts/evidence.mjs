import { chromium, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'

const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1360, height: 970 } })
  await page.context().setOffline(true)
  await page.goto(pathToFileURL(resolve(process.argv[2] || 'dist/index.html')).href)
  await expect(page.locator('.total strong')).toHaveText('7')
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: 'docs/audit.png', fullPage: true })
  await page.locator('.row').first().click()
  await expect(page.locator('.mark')).toBeVisible()
  await page.locator('.tabs').evaluate((el) => el.scrollIntoView())
  await page.screenshot({ path: 'docs/finding.png' })
  await page.locator('.tabs button').last().click()
  await page.locator('.candidate .primary').click()
  await expect(page.getByText('7 fixed · 0 remaining · 0 new')).toBeVisible()
  await page.screenshot({ path: 'docs/comparison.png', fullPage: true })
  for (const name of ['Printable HTML', 'Markdown', 'JSON']) {
    await page.locator('.export summary').click()
    const saving = page.waitForEvent('download')
    await page.getByRole('button', { name, exact: true }).click()
    const file = await saving
    const content = readFileSync(await file.path(), 'utf8')
    expect(content).toContain('Automated checks catch only some barriers')
    expect(content).toContain('Cedar Library · Fixed')
    expect(content).toContain('Keyboard path')
    console.log(file.suggestedFilename(), content.length)
  }
} finally {
  await browser.close()
}
