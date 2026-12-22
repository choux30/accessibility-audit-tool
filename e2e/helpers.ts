import { expect, type Page } from '@playwright/test'
import type { AuditReport } from '../src/engine/schema'
export async function ready(page: Page) {
  await page.goto('/')
  await expect(page.locator('.total strong')).toHaveText('7')
}
export async function getReport(page: Page): Promise<AuditReport> {
  await page.locator('.export summary').click()
  const file = page.waitForEvent('download')
  await page.getByRole('button', { name: 'JSON', exact: true }).click()
  const body = await (await file).createReadStream()
  let json = ''
  body.setEncoding('utf8')
  for await (const chunk of body) json += chunk
  return JSON.parse(json)
}
export async function paste(page: Page, html: string) {
  await page.getByRole('button', { name: 'Paste HTML' }).click()
  await page.getByLabel('HTML to audit').fill(html)
  await page.getByRole('button', { name: 'Run audit' }).click()
  await expect(page.getByRole('heading', { name: 'Pasted HTML' })).toBeVisible()
}
