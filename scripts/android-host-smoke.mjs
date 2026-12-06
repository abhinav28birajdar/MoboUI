/**
 * Run against an opted-in MoboUI Android API and its local Docker Engine.
 * Uses the repository's trusted starters and deletes the device on completion.
 */
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { setTimeout as delay } from 'node:timers/promises'
import { promisify } from 'node:util'

const accessToken = process.env.PLAYGROUND_ACCESS_TOKEN
const api = (process.env.MOBOUI_ANDROID_SMOKE_URL || 'http://127.0.0.1:4000').replace(/\/$/, '')
const endpoint = new URL(api)
assert.ok(accessToken?.length >= 32, 'Set PLAYGROUND_ACCESS_TOKEN to the host access key.')
assert.ok(endpoint.protocol === 'https:' ||
  (endpoint.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(endpoint.hostname)),
'Use HTTPS for remote API connections.')

const templates = JSON.parse(await readFile(new URL('../server/runtimes/android-build/templates.json', import.meta.url), 'utf8'))
const execute = promisify(execFile)
const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
let credentials = {}

async function request(path, { method = 'GET', body, headers } = {}) {
  const response = await fetch(api + '/v1' + path, {
    method, headers: { ...credentials, ...headers }, body, signal: AbortSignal.timeout(90000),
  })
  if (!response.ok) throw new Error(`${method} ${path} failed with HTTP ${response.status}: ${(await response.text()).slice(0, 300)}`)
  return response
}

async function post(path, body) {
  const response = await request(path, {
    method: 'POST',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  })
  return response.status === 204 ? undefined : response.json()
}

const { token: owner } = await post('/auth', { accessToken })
credentials = { Authorization: `Bearer ${owner}` }
const session = await post('/android/sessions')
credentials['X-Android-Session'] = session.token
assert.match(session.id, /^[a-f0-9-]{36}$/)
const path = '/android/sessions/' + session.id

async function waitFor(description, accepts, timeoutMs = 240000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    const state = await (await request(path)).json()
    if (state.state === 'ERROR') throw new Error(state.logs.join('\n'))
    if (accepts(state)) return state
    await delay(1800)
  }
  const state = await (await request(path)).json()
  throw new Error(`${description} timed out. Last state: ${state.state}\n${state.logs.join('\n')}`)
}

async function adb(...args) {
  const { stdout } = await execute('docker', ['exec', 'moboui-native-' + session.id, 'adb', '-s', 'emulator-5554', ...args], {
    timeout: 15000, maxBuffer: 1024 * 1024,
  })
  return stdout
}

async function hierarchy() {
  await adb('shell', 'uiautomator', 'dump', '/data/local/tmp/moboui-smoke.xml')
  return adb('shell', 'cat', '/data/local/tmp/moboui-smoke.xml')
}

try {
  const boot = await waitFor('Android boot', state => state.state === 'READY')
  console.log(`Android boot: ${boot.bootMs} ms`)
  assert.ok(boot.builds, 'Enable ANDROID_BUILD_IMAGE for native smoke tests.')

  for (const [name, files] of Object.entries(templates)) {
    // Remove the previous installation so a failed build cannot pass on its state.
    if (name !== 'java') {
      await post(path + '/apk/uninstall')
      await waitFor('uninstall', state => state.state === 'READY' && !state.package)
    }
    await post(path + '/runtime/build', { files })
    const built = await waitFor(`${name} build and install`, state => !['BUILDING', 'INSTALLING'].includes(state.state), 360000)
    assert.equal(built.state, 'RUNNING', built.logs.join('\n'))
    assert.equal(built.package.name, 'app.moboui.counter')
    assert.ok(built.artifact)
    console.log(`${name} build: ${built.buildMs} ms`)
  }

  const frame = Buffer.from(await (await request(path + '/emulator/screenshot')).arrayBuffer())
  assert.deepEqual(frame.subarray(0, 8), png)
  const width = frame.readUInt32BE(16)
  const height = frame.readUInt32BE(20)
  const initial = await hierarchy()
  assert.match(initial, /text="Count: 0"/)
  const button = /text="Add one"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/i.exec(initial)
  assert.ok(button, 'The Compose counter button is visible in the Android UI.')
  const [, left, top, right, bottom] = button.map(Number)
  await post(path + '/emulator/input', { kind: 'tap', x: (left + right) / (2 * (width - 1)), y: (top + bottom) / (2 * (height - 1)) })
  assert.match(await hierarchy(), /text="Count: 1"/)

  const artifact = Buffer.from(await (await request(path + '/runtime/apk')).arrayBuffer())
  assert.equal(artifact.readUInt32LE(0), 0x04034b50)
  console.log(`Android touch, PNG screenshot (${frame.length} bytes), and APK export (${artifact.length} bytes) passed.`)
} finally {
  await request(path, { method: 'DELETE' })
}

const { stdout } = await execute('docker', ['ps', '-aq', '--filter', 'name=moboui-native-' + session.id])
assert.equal(stdout.trim(), '', 'The host removed the device and its build containers.')
console.log('Android session cleanup passed.')
