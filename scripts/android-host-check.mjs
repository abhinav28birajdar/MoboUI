import { access } from 'node:fs/promises'
import { constants } from 'node:fs'
import { spawnSync } from 'node:child_process'

const checks = []
checks.push({ name: 'Linux host', ok: process.platform === 'linux', detail: 'Native emulator containers require Linux/KVM; Docker Desktop on Windows is not a KVM host.' })
try { await access('/dev/kvm', constants.R_OK | constants.W_OK); checks.push({ name: 'KVM access', ok: true }) }
catch { checks.push({ name: 'KVM access', ok: false, detail: '/dev/kvm must exist and be readable/writable by the emulator host operator.' }) }
for (const [name, command, args] of [['Docker Engine', 'docker', ['info', '--format', '{{.OSType}}']], ['Android platform tools', 'adb', ['version']]]) {
  const result = spawnSync(command, args, { encoding: 'utf8', timeout: 15000 })
  checks.push({ name, ok: result.status === 0, detail: result.status === 0 ? result.stdout.trim() : 'Unavailable: ' + (result.error?.message || result.stderr.trim()) })
}
console.log(JSON.stringify({ available: checks.every(check => check.ok), checks }, null, 2))
if (checks.some(check => !check.ok)) process.exitCode = 1
