import { test, expect } from '@playwright/test'
import { ready, paste, getReport } from './helpers'
const markup = `<html lang="en"><head><title>Local only</title><script>parent.document.title="ran"</script>
<link rel="stylesheet" href="https://example.org/page.css"><meta http-equiv="refresh" content="0;url=https://example.org/">
<style>@import url(https://example.org/hi);body{background:url(https://example.org/pic)}</style></head>
<body onload="parent.document.title='ran'"><main><h1>Check me</h1>
<iframe src="https://example.org"></iframe><img src="https://example.org" onerror="parent.document.title='ran'" width="30" height="40">
<a href="javascript:alert(1)">Click here</a><input value="SENSITIVE"><button onclick="alert(1)"></button></main></body></html>`
for (const kind of ['paste', 'upload'])
  test(kind + ' makes no requests, stores nothing and executes no markup', async ({ page }) => {
    await ready(page)
    const calls: string[] = []
    await page.route('**/*', (route) => {
      calls.push(route.request().url())
      return route.abort()
    })
    if (kind === 'paste') await paste(page, markup)
    else {
      await page.getByText('Upload file').click()
      await page
        .getByLabel('HTML file')
        .setInputFiles({ name: 'local.html', mimeType: 'text/html', buffer: Buffer.from(markup) })
      await page.locator('.primary').click()
      await expect(page.getByRole('heading', { name: 'local.html' })).toBeVisible()
    }
    expect(await page.title()).toContain('Clearpath')
    const doc = page.frameLocator('.preview iframe')
    await expect(doc.locator('script,iframe,[onload],[onclick],[onerror],[src]')).toHaveCount(0)
    await expect(doc.locator('a')).toHaveAttribute('href', '#link-1')
    const r = await getReport(page)
    expect(r.findings.length).toBeGreaterThan(1)
    expect(JSON.stringify(r)).not.toMatch(/SENSITIVE|javascript:|onerror|onclick|<script>/i)
    expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0)
    expect(calls).toEqual([])
  })
