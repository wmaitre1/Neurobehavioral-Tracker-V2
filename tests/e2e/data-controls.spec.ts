import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { loadSample } from './helpers'

test('export JSON → clear my local data → import restores everything', async ({ page }) => {
  await loadSample(page)
  const code = (await page.getByRole('heading', { level: 1 }).textContent())?.trim() ?? ''
  expect(code).toMatch(/^DEMO-/)

  // A V1 key on the same origin must survive "Clear my local data".
  await page.evaluate(() => localStorage.setItem('nbrt_v1', '{"sessions":[]}'))

  await page.goto('./#/settings')
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export all (JSON)' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toMatch(/^nbrt-v2-export-\d{4}-\d{2}-\d{2}\.json$/)
  const file = await download.path()
  const json = JSON.parse(await readFile(file, 'utf8'))
  expect(json.app).toBe('nbrt-v2')
  expect(json.data.patients).toHaveLength(1)

  await page.getByRole('button', { name: 'Clear my local data…' }).click()
  const dialog = page.getByRole('alertdialog')
  await expect(dialog).toContainText('1 patient, 8 sessions')
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused()
  await dialog.getByRole('button', { name: 'Delete everything' }).click()
  await expect(page.locator('#main').getByText('No patients yet')).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('nbrt_v1'))).not.toBeNull()

  await page.goto('./#/settings')
  await page.locator('#import-file').setInputFiles(file)
  await expect(page.getByRole('region', { name: 'Import preview' })).toContainText('1 patient, 8 sessions')
  await page.getByRole('region', { name: 'Import preview' }).getByRole('button', { name: 'Import' }).click()
  await expect(page.getByText('Import complete')).toBeVisible()
  await page.goto('./')
  await expect(page.getByRole('link', { name: code }).first()).toBeVisible()
})

test('an invalid import file is rejected without changing anything', async ({ page }) => {
  await page.goto('./#/settings')
  await page.locator('#import-file').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}') })
  await expect(page.getByRole('alert')).toContainText("can't be imported")
})
