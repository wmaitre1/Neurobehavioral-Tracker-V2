import { expect, test } from '@playwright/test'
import { createPatient } from './helpers'

test('the app reloads and keeps data while offline', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Service worker offline emulation is most reliable in Chromium')
  await page.goto('./')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await createPatient(page)
  const code = (await page.getByRole('heading', { level: 1 }).textContent())?.trim() ?? ''

  await context.setOffline(true)
  await page.reload()
  await page.goto('./')
  await expect(page.getByRole('link', { name: code }).first()).toBeVisible()
  await context.setOffline(false)
})
