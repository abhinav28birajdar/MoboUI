import { test, expect } from '@playwright/test'
import { getExamples } from '../../lib/playground/examples'

async function waitForRuntime(page: import('@playwright/test').Page, timeout: number) {
  await expect.poll(async () => {
    const state = await page.getByTestId('preview-status').innerText()
    if (state === 'failed') throw new Error(await page.getByRole('region', { name: 'Runtime console', exact: true }).innerText())
    return state
  }, { timeout }).toBe('running')
}

test('isolated Vite worker executes editor code and preserves state on live edits', async ({ page }) => {
  test.skip(process.env.E2E_WORKERS !== '1', 'Requires the local API and Docker worker image')
  test.setTimeout(180000)
  await page.goto('/playground/react-native?example=counter')
  const dismiss = page.getByRole('button', { name: 'Dismiss introduction' })
  if (await dismiss.isVisible()) await dismiss.click()
  await page.getByRole('button', { name: 'Run', exact: true }).click()
  await waitForRuntime(page, 90000)
  const preview = page.frameLocator('iframe[title="Live application preview"]')
  await expect(preview.getByText('Count: 0', { exact: true })).toBeVisible({ timeout: 90000 })
  await expect(page.getByTestId('preview-status')).toHaveText('running')
  await preview.getByRole('button', { name: 'Increment', exact: true }).click()
  await expect(preview.getByText('Count: 1', { exact: true })).toBeVisible()
  const editor = page.getByRole('textbox', { name: 'Source code for react-native/App.tsx', exact: true })
  await editor.focus(); await editor.press('ControlOrMeta+A')
  await page.keyboard.insertText(getExamples('react-native')[0].files['App.tsx'].replace('Make something move.', 'Edited live in MoboUI.'))
  await expect(preview.getByText('Edited live in MoboUI.')).toBeVisible({ timeout: 30000 })
  await expect(preview.getByText('Count: 1', { exact: true })).toBeVisible()
  await expect(page.getByTestId('preview-status')).toHaveText('running')
  await page.getByRole('button', { name: 'Stop preview', exact: true }).click()
  await expect(page.getByTestId('preview-status')).toHaveText('stopped')
  await expect(page.locator('iframe[title="Live application preview"]')).toHaveCount(0)
})

test('isolated Flutter worker compiles the editor project and reports running', async ({ page }) => {
  test.skip(process.env.E2E_WORKERS !== '1', 'Requires the local API and Flutter worker image')
  test.setTimeout(360000)
  await page.goto('/playground/flutter?example=counter')
  await page.getByRole('button', { name: 'Run', exact: true }).click()
  await waitForRuntime(page, 300000)
  const frame = page.frameLocator('iframe[title="Live application preview"]')
  // Flutter enables its semantic DOM on request; this is its real engine output.
  const semantics = frame.locator('flt-semantics-placeholder')
  if (await semantics.count()) await semantics.evaluate((node: HTMLElement) => node.click())
  await expect(frame.getByRole('button', { name: 'Increment' })).toBeVisible()
  await frame.getByRole('button', { name: 'Increment' }).click()
  await expect(frame.getByText('Count: 1', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Stop preview', exact: true }).click()
})
