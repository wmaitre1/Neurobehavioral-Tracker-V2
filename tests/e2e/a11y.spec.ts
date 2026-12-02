import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { createPatient, loadSample, startSession } from './helpers'

async function expectNoSeriousViolations(page: Page, label: string) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
  expect(
    serious.map(
      (v) => `${label}: ${v.id} (${v.impact}) ${v.nodes.map((n) => `${n.target.join(' ')} ${n.html.slice(0, 160)}`).slice(0, 2).join(' | ')}`,
    ),
  ).toEqual([])
}

test('no serious or critical axe violations on the main screens', async ({ page }) => {
  await page.goto('./')
  await expectNoSeriousViolations(page, 'patients (empty)')

  await page.goto('./#/settings')
  await expectNoSeriousViolations(page, 'settings')

  await createPatient(page)
  await expectNoSeriousViolations(page, 'patient sessions')
  await startSession(page)
  await expectNoSeriousViolations(page, 'stimuli')
  await page.getByRole('tab', { name: 'Commands' }).click()
  await expectNoSeriousViolations(page, 'commands')
  await page.getByRole('tab', { name: 'Vitals' }).click()
  await expectNoSeriousViolations(page, 'vitals')

  await loadSample(page)
  await expectNoSeriousViolations(page, 'trends')
})

test('dark mode has no serious contrast problems', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await loadSample(page)
  await expectNoSeriousViolations(page, 'trends (dark)')
})
