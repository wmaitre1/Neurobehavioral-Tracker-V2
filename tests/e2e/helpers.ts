import { expect, type Locator, type Page } from '@playwright/test'

/**
 * Clicks the visible chip for a radio option. React Aria keeps the real <input>
 * visually hidden, so we click its <label> the way a user would.
 */
export async function choose(scope: Page | Locator, name: string) {
  await scope.getByRole('radio', { name, exact: true }).first().locator('xpath=ancestor::label[1]').click()
}

/** Creates a demo patient through the UI and returns to its page. */
export async function createPatient(page: Page) {
  await page.goto('./')
  await page.getByRole('button', { name: 'New patient' }).first().click()
  const dialog = page.getByRole('dialog')
  await choose(dialog, 'TBI')
  await dialog.getByRole('button', { name: 'Create patient' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('DEMO-')
}

/** Starts a session with the minimum required setup and lands on Stimuli. */
export async function startSession(page: Page) {
  await page.getByRole('link', { name: 'Start session' }).click()
  await choose(page, 'OT')
  await choose(page, 'Supine')
  await page.getByRole('button', { name: 'Start session' }).click()
  await expect(page.getByTestId('stimulus-group')).toBeVisible()
}

export async function loadSample(page: Page) {
  await page.goto('./')
  await page.getByRole('button', { name: 'Load sample patient' }).first().click()
  await expect(page.getByText('Response rate by modality')).toBeVisible()
}
