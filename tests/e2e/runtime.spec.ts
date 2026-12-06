import { test, expect } from '@playwright/test'
import { createRequire } from 'node:module'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'node:http'
import { getExamples } from '../../lib/playground/examples'

const loadModule = createRequire(join(process.cwd(), 'package.json'))
const { buildProject } = loadModule('./server/runtimes/react-native/build.cjs') as {
  buildProject: (input: { files: Record<string, string> }, work: string) => Promise<void>
}

// Only committed trusted examples are compiled on the test host. The application
// service always uses Docker for submitted source; this is not a service fallback.
for (const id of ['counter', 'login', 'showcase', 'runtime-error']) test('real React Native Web execution: ' + id, async ({ page }) => {
  const example = getExamples('react-native').find(item => item.id === id)!
  const work = await mkdtemp(join(tmpdir(), 'moboui-rn-test-'))
  const server = createServer(async (req, res) => {
    const file = req.url === '/app.js' ? 'app.js' : 'index.html'
    if (req.url === '/moboui-bridge.js') {
      res.setHeader('Content-Type', 'text/javascript')
      res.end('window.__MOBOUI_READY__=()=>document.body.dataset.ready="true";window.__MOBOUI_ERROR__=e=>document.body.dataset.error=String(e);addEventListener("error",e=>window.__MOBOUI_ERROR__(e.error));')
      return
    }
    res.setHeader('Content-Type', file.endsWith('.js') ? 'text/javascript' : 'text/html')
    res.end(await readFile(join(work, 'output', file)))
  })
  try {
    await buildProject({ files: example.files }, work)
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
    const address = server.address() as { port: number }
    await page.goto('http://127.0.0.1:' + address.port)
    await expect(page.locator('body')).toHaveAttribute('data-ready', 'true')
    if (id === 'counter') {
      await page.getByRole('button', { name: 'Increment', exact: true }).click()
      await expect(page.getByText('Count: 1', { exact: true })).toBeVisible()
      await page.getByRole('button', { name: 'Decrement', exact: true }).click()
      await expect(page.getByText('Count: 0', { exact: true })).toBeVisible()
      await buildProject({ files: { 'App.tsx': example.files['App.tsx'].replace('Make something move.', 'Live source update verified.') } }, work)
      await page.reload()
      await expect(page.getByText('Live source update verified.')).toBeVisible()
    } else if (id === 'login') {
      await page.getByRole('button', { name: 'Validate form' }).click()
      await expect(page.getByText('Enter a valid email address.')).toBeVisible()
      await page.getByLabel('Email address').fill('builder@example.com')
      await page.getByLabel('Password', { exact: true }).fill('long-password')
      await page.getByRole('button', { name: 'Validate form' }).click()
      await expect(page.getByText('Form validated. This demo does not sign you in.')).toBeVisible()
    } else if (id === 'showcase') {
      await page.getByRole('button', { name: 'Save Morning focus' }).click()
      await expect(page.getByText('1 saved ideas')).toBeVisible()
      await page.getByRole('switch', { name: 'Compact cards' }).click()
      await expect(page.getByText('Build a small habit with room to explore.', { exact: false })).toHaveCount(0)
    } else {
      await page.getByRole('button', { name: 'Trigger runtime error' }).click()
      await expect(page.locator('body')).toHaveAttribute('data-error', /MOBOUI intentional runtime error/)
    }
  } finally {
    await new Promise<void>(resolve => server.close(() => resolve()))
    await rm(work, { recursive: true, force: true })
  }
})

test('React Native Web compiler rejects syntax errors and native-only imports', async () => {
  const work = await mkdtemp(join(tmpdir(), 'moboui-rn-test-'))
  try {
    await expect(buildProject({ files: getExamples('react-native').find(item => item.id === 'compile-error')!.files }, work)).rejects.toThrow()
    await expect(buildProject({ files: { 'App.tsx': "import camera from 'react-native-camera'; export default camera;" } }, work)).rejects.toThrow(/Unsupported module/)
  } finally { await rm(work, { recursive: true, force: true }) }
})
