import { test, expect } from '@playwright/test'
import { ready } from './helpers'
test('run, inspect, mark, compare and export by keyboard', async ({ page }) => {
  await ready(page)
  async function reach(selector: string) {
    for (let i = 0; i < 55; i++) {
      if (
        await page
          .locator(selector)
          .first()
          .evaluate((el) => el === document.activeElement)
      )
        return
      await page.keyboard.press('Tab')
      expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe('IFRAME')
    }
    throw Error('Could not reach ' + selector)
  }
  const enter = () => page.keyboard.press('Enter')
  await reach('#page')
  await reach('.primary')
  await enter()
  await expect(page.locator('.reportTitle h2')).toBeFocused()
  await reach('.row')
  await enter()
  await expect(page.locator('.row').first()).toBeFocused()
  await expect(page.locator('.body')).toBeVisible()
  await enter()
  await reach('.tabs button:nth-child(2)')
  await enter()
  await reach('.manual select')
  await page.keyboard.press('ArrowDown')
  await expect(page.locator('.manual select').first()).toHaveValue('pass')
  await reach('.tabs button:nth-child(3)')
  await enter()
  await reach('.candidate .primary')
  await enter()
  await expect(page.locator('.diff')).toBeVisible()
  await reach('.export summary')
  await enter()
  await reach('.dropdown button')
  const save = page.waitForEvent('download')
  await enter()
  expect((await save).suggestedFilename()).toMatch(/html$/)
})
