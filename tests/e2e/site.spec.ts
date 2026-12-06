import { test, expect } from '@playwright/test'

test('all sitemap routes and local tools respond successfully', async ({ request }) => {
  test.setTimeout(300_000)
  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.ok()).toBeTruthy()
  const routes = [...(await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(match => new URL(match[1]).pathname)
  routes.push('/dashboard', '/dashboard/favorites', '/dashboard/history', '/dashboard/projects', '/dashboard/settings', '/community/submit', '/playground/expo', '/playground/flutter', '/playground/react-native', '/rss.xml', '/robots.txt')
  for (const route of [...new Set(routes)]) {
    const response = await request.get(route)
    expect(response.status(), route).toBe(200)
  }
})

test('playground edits, saves, switches devices and keeps mobile controls usable', async ({ page }) => {
  await page.goto('/playground/react-native?example=counter')
  await expect(page.getByTestId('playground-studio')).toBeVisible()
  await page.getByLabel('Preview device').selectOption('pixel')
  await expect(page.getByLabel('Preview device')).toHaveValue('pixel')
  await page.getByRole('button', { name: 'Rotate device', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Rotate device', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.getByLabel('Project name').fill('Browser verified project')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await page.goto('/dashboard/projects')
  await expect(page.getByText('Browser verified project')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Browser verified project')).toBeVisible()
  for (const width of [320, 375, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 })
    await page.goto('/playground/flutter?example=counter')
    await expect(page.getByTestId('playground-studio')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'overflow at ' + width).toBeTruthy()
    if (width < 768) {
      await page.getByRole('button', { name: 'preview', exact: true }).click()
      await expect(page.getByLabel('Preview device')).toBeVisible()
    }
  }
})

test('native project editors expose the starter and build requirements', async ({ page }) => {
  await page.goto('/playground/java')
  await expect(page.getByRole('heading', { name: 'Java + XML project' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Build and run' })).toBeDisabled()
  await page.getByLabel('New project file path').fill('app/src/main/res/values/strings.xml')
  await page.getByRole('button', { name: 'Add file' }).click()
  await expect(page.getByRole('button', { name: 'app/src/main/res/values/strings.xml' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('link', { name: 'Jetpack Compose' }).click()
  await expect(page.getByRole('heading', { name: 'Jetpack Compose project' })).toBeVisible()
  await page.getByRole('link', { name: 'Devices', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Android device profiles' })).toBeVisible()
})

test('Expo runs editor files on a non-Snack origin', async ({ page, baseURL }) => {
  const local = new URL('/playground/expo?example=counter', baseURL)
  test.skip(!['localhost', '127.0.0.1'].includes(local.hostname) || Boolean(process.env.NEXT_PUBLIC_EXPO_WEB_PLAYER_URL),
    'Requires a local site with the default Expo web player.')
  local.hostname = '127.0.0.1'
  await page.goto(local.href)
  await page.getByRole('button', { name: 'Run', exact: true }).click()
  const app = page.frameLocator('iframe[title="Live application preview"]')
  await expect(app.getByText('Count: 0', { exact: true })).toBeVisible()
  await app.getByRole('button', { name: 'Increment', exact: true }).click()
  await expect(app.getByText('Count: 1', { exact: true })).toBeVisible()
  await expect(page.getByTestId('preview-status')).toHaveText('running')
  await page.getByTestId('code-editor').locator('.view-lines').click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText("import {Text} from 'react-native'; export default function App(){return <Text>Live source edit</Text>}")
  await expect(app.getByText('Live source edit', { exact: true })).toBeVisible()
  await page.getByLabel('STARTER EXAMPLE', { exact: true }).selectOption('runtime-error')
  await app.getByRole('button', { name: 'Trigger runtime error' }).click()
  await expect(page.getByTestId('preview-status')).toHaveText('failed')
})

test('Expo executes the actual counter and reports a user-triggered runtime error', async ({ page }) => {
  // Expo's hosted player explicitly permits localhost for development.
  test.skip(process.env.E2E_EXPO !== '1', 'Opt in with E2E_EXPO=1; requires Expo hosted services.')
  test.setTimeout(180_000)
  await page.goto('/playground/expo?example=counter')
  await page.getByRole('button', { name: 'Run', exact: true }).click()
  const app = page.frameLocator('iframe[title="Live application preview"]')
  await expect(app.getByText('Count: 0', { exact: true })).toBeVisible({ timeout: 90_000 })
  await expect(page.getByTestId('preview-status')).toHaveText('running', { timeout: 90_000 })
  await app.getByRole('button', { name: 'Increment', exact: true }).click()
  await expect(app.getByText('Count: 1', { exact: true })).toBeVisible()
  await expect(page.getByTestId('preview-status')).toHaveText('running')
  await page.getByLabel('STARTER EXAMPLE', { exact: true }).selectOption('runtime-error')
  await app.getByRole('button', { name: 'Trigger runtime error' }).click()
  await expect(page.getByTestId('preview-status')).toHaveText('failed')
})
