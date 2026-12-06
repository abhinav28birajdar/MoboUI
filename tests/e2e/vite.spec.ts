import { test, expect } from '@playwright/test'
import { mkdtemp, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawn } from 'node:child_process'
import { getExamples } from '../../lib/playground/examples'

test('Vite applies source edits with React state preserved and exposes compiler errors', async ({ page, request }) => {
  test.setTimeout(120000)
  const work = await mkdtemp(join(tmpdir(), 'moboui-vite-test-'))
  const input = join(work, 'project.json')
  const source = getExamples('react-native')[0].files
  const port = 45173
  const base = '/live/trusted-test/test-token/'
  const project = { files: source, revision: 1, sessionId: 'trusted-test', base, parentOrigin: 'http://localhost:' + port, previewOrigin: 'http://localhost:' + port }
  await writeFile(input, JSON.stringify(project))
  let logs = ''
  const child = spawn(process.execPath, ['server/runtimes/react-native/vite.mjs'], { cwd: process.cwd(), env: { ...process.env, WORK_DIR: work, PROJECT_INPUT: input, VITE_PORT: String(port) }, stdio: ['ignore', 'pipe', 'pipe'] })
  child.stdout.on('data', chunk => { logs += chunk.toString() })
  child.stderr.on('data', chunk => { logs += chunk.toString() })
  try {
    await expect.poll(async () => {
      if (child.exitCode !== null) throw new Error(logs)
      return (await request.get(`http://localhost:${port}${base}`).catch(() => null))?.status()
    }, { timeout: 60000, message: 'Vite startup' }).toBe(200)
    await page.goto(`http://localhost:${port}${base}`)
    await expect(page.getByText('Count: 0', { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Increment', exact: true }).click()
    await expect(page.getByText('Count: 1', { exact: true })).toBeVisible()
    await writeFile(input, JSON.stringify({ ...project, revision: 2, files: { 'App.tsx': source['App.tsx'].replace('Make something move.', 'Fast Refresh preserves my state.') } }))
    await expect(page.getByText('Fast Refresh preserves my state.')).toBeVisible()
    await expect(page.getByText('Count: 1', { exact: true })).toBeVisible()
    await writeFile(input, JSON.stringify({ ...project, revision: 3, files: getExamples('react-native').find(item => item.id === 'compile-error')!.files }))
    await expect(page.locator('vite-error-overlay')).toBeAttached()
  } catch (error) { console.error(logs.slice(-6000)); throw error }
  finally {
    if (child.exitCode === null) {
      const ended = new Promise<void>(resolve => child.once('exit', () => resolve()))
      child.kill()
      await ended
    }
    await rm(work, { recursive: true, force: true })
  }
})
