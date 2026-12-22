import { test, expect } from '@playwright/test'
import { ready, getReport, paste } from './helpers'
test.beforeEach(async ({ page }) => ready(page))
test('inspect, filter, record a check, compare and export', async ({ page }) => {
  const first = page.locator('.row').first()
  await first.click()
  await expect(page.locator('.mark')).toBeVisible()
  await expect(page.getByText('How to fix it')).toBeVisible()
  await page.getByLabel('Filter by confidence').selectOption('needs-review')
  await expect(page.locator('.row')).toHaveCount(1)
  await page.getByRole('button', { name: /Manual checks/ }).click()
  await page.getByLabel('Keyboard path result').selectOption('fail')
  await page.getByLabel('Keyboard path note').fill('Menu traps focus')
  await page.locator('.tabs button').last().click()
  await page.locator('.candidate .primary').click()
  await expect(page.getByText('7 fixed · 0 remaining · 0 new')).toBeVisible()
  const r = await getReport(page)
  expect(r.manual[0]).toMatchObject({ status: 'fail', note: 'Menu traps focus' })
  expect(r).toMatchObject({
    comparison: { counts: { fixed: 7, remaining: 0, new: 0 } },
    summary: { total: 7, confidence: { certain: 3, likely: 3, 'needs-review': 1 } },
  })
})
test('same page yields same ordered output', async ({ page }) => {
  const a = await getReport(page)
  await page.locator('.primary').first().click()
  await expect(page.locator('.reportTitle h2')).toBeFocused()
  const b = await getReport(page)
  expect(b.findings).toEqual(a.findings)
})
test('imports validated report and detects a new issue', async ({ page }) => {
  const original = await getReport(page)
  await page.locator('#page').selectOption('fixed-1')
  await page.locator('.primary').click()
  await expect(page.locator('.total strong')).toHaveText('0')
  await page.locator('.tabs button').last().click()
  await page.getByText('Import JSON').click()
  const file = page.getByLabel('Saved JSON report')
  await file.setInputFiles({ name: 'old.json', mimeType: 'application/json', buffer: Buffer.from('{}') })
  await page.locator('.candidate .primary').click()
  await expect(page.getByRole('alert')).toBeVisible()
  await file.setInputFiles({
    name: 'old.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(original)),
  })
  await page.locator('.candidate .primary').click()
  await expect(page.getByText('0 fixed · 0 remaining · 7 new')).toBeVisible()
})
test('fresh report clears old review and pasted input', async ({ page }) => {
  await page.getByRole('button', { name: /Manual checks/ }).click()
  await page.getByLabel('Visible focus result').selectOption('pass')
  await paste(page, '<main><h1>New</h1></main>')
  await expect(page.getByLabel('HTML to audit')).toHaveValue('')
  const r = await getReport(page)
  expect(r.manual.every((m) => m.status === 'not-tested')).toBeTruthy()
  expect(r.findings.filter((f) => f.ruleId === 'page-language-title')).toHaveLength(2)
})
