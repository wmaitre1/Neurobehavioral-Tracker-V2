import { expect, test } from '@playwright/test'
import { choose, createPatient, startSession } from './helpers'

test.describe('stimulus trial entry', () => {
  test.beforeEach(async ({ page }) => {
    await createPatient(page)
    await startSession(page)
  })

  test('nothing is pre-selected and Save is visible without scrolling at 1280×720', async ({ page }) => {
    const radios = page.getByTestId('stimulus-group').getByRole('radio')
    expect(await radios.evaluateAll((els) => els.filter((e) => (e as HTMLInputElement).checked).length)).toBe(0)
    const save = page.getByTestId('save-trial')
    await expect(save).toBeDisabled()
    await expect(save).toBeInViewport()
  })

  test('a trial can be logged keyboard-only, with Save ≤ 6 Tab presses from Stimulus', async ({ page }) => {
    // Focus the stimulus group and choose "Cold" by typing its first letter.
    await page.getByTestId('stimulus-group').getByRole('radio').first().focus()
    await page.keyboard.press('c')
    await expect(page.getByRole('radio', { name: /Cold/ })).toBeChecked()

    await page.keyboard.press('Tab') // Site
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('Tab') // Response
    await page.keyboard.press('w') // Withdrawal

    await expect(page.getByTestId('save-trial')).toContainText('Save: Cold')

    // Count Tab presses from the stimulus group to the Save button.
    await page.getByTestId('stimulus-group').getByRole('radio', { checked: true }).focus()
    let presses = 0
    for (; presses < 12; presses++) {
      const onSave = await page.evaluate(() => document.activeElement?.getAttribute('data-testid') === 'save-trial')
      if (onSave) break
      await page.keyboard.press('Tab')
    }
    expect(presses).toBeLessThanOrEqual(6)

    // Enter from within the composer saves the trial.
    await page.getByTestId('response-group').getByRole('radio', { checked: true }).focus()
    await page.keyboard.press('Enter')
    const log = page.getByRole('table', { name: /Stimulus trials in this session/ })
    await expect(log.getByRole('row')).toHaveCount(2)
    await expect(log).toContainText('Withdrawal')

    // Selections clear for the next trial (V1 issue #5).
    await expect(page.getByTestId('save-trial')).toBeDisabled()

    // Same again repeats the last trial, then Ctrl/⌘+Z undoes it.
    await page.getByRole('button', { name: /Same again/ }).click()
    await expect(log.getByRole('row')).toHaveCount(3)
    await page.getByTestId('stimulus-group').getByRole('radio').first().focus()
    await page.keyboard.press(process.platform === 'darwin' ? 'Meta+z' : 'Control+z')
    await expect(log.getByRole('row')).toHaveCount(2)
  })

  test('a half-entered trial survives switching tabs', async ({ page }) => {
    await choose(page.getByTestId('stimulus-group'), 'Cold')
    await choose(page.getByTestId('site-group'), 'RUE')
    await page.getByRole('tab', { name: /Commands/ }).click()
    await page.getByRole('tab', { name: /Stimuli/ }).click()
    await expect(page.getByRole('radio', { name: /Cold/ })).toBeChecked()
    await expect(page.getByTestId('save-trial')).toContainText('choose response')
  })

  test('tabs show how much has been logged, and icon buttons have tooltips', async ({ page }) => {
    await expect(page.getByRole('tab', { name: /Stimuli\s*0 logged/ })).toBeVisible()
    await choose(page.getByTestId('stimulus-group'), 'Cold')
    await choose(page.getByTestId('site-group'), 'RUE')
    await choose(page.getByTestId('response-group'), 'Withdrawal')
    await page.getByTestId('save-trial').click()
    await expect(page.getByRole('tab', { name: /Stimuli\s*1 logged/ })).toBeVisible()
    await page.getByRole('button', { name: 'Delete trial 1' }).hover()
    await expect(page.getByRole('tooltip')).toHaveText('Delete trial (can be undone)')
  })

  test('picking a command moves focus to the result buttons', async ({ page }) => {
    await page.getByRole('tab', { name: /Commands/ }).click()
    await page.getByRole('combobox').fill('Squeeze')
    await page.getByRole('option', { name: 'Squeeze my hand' }).last().click()
    await expect(page.getByRole('button', { name: /^Correct/ })).toBeFocused()
    await page.keyboard.press('c')
    await expect(page.getByRole('list', { name: 'Results by command' })).toContainText('1/1 correct')
  })

  test('auditory stimuli only offer ear sites (V1 issue #6)', async ({ page }) => {
    await choose(page.getByTestId('stimulus-group'), 'Voice')
    const sites = page.getByTestId('site-group').getByRole('radio')
    await expect(sites).toHaveCount(3)
    await expect(page.getByTestId('site-group')).toContainText('R ear')
    await expect(page.getByTestId('site-group')).not.toContainText('RUE')
  })

  test('the command stays selected after each result (V1 issue #2)', async ({ page }) => {
    await page.getByRole('tab', { name: 'Commands' }).click()
    const input = page.getByRole('combobox', { name: 'Command' })
    await input.fill('Squeeze')
    await page.getByRole('option', { name: 'Squeeze my hand' }).last().click()
    await page.getByRole('button', { name: /^Correct/ }).click()
    await page.getByRole('button', { name: /^Equivocal/ }).click()
    await expect(input).toHaveValue('Squeeze my hand')
    await expect(page.getByRole('list', { name: 'Results by command' })).toContainText('1/1 correct · 1 equivocal')
  })
})
