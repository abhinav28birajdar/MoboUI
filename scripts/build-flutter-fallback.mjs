// Build only the trusted committed counter, never editor submissions.
import { mkdtemp, writeFile, cp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve, dirname, basename } from 'node:path'
import { spawnSync } from 'node:child_process'
import { getExamples } from '../lib/playground/examples.ts'
const work = await mkdtemp(join(tmpdir(), 'moboui-flutter-fallback-'))
function flutter(command) {
  const args = command.split(' ')
  const result = spawnSync(process.platform === 'win32' ? 'cmd.exe' : 'flutter', process.platform === 'win32' ? ['/d', '/s', '/c', 'flutter ' + command] : args, { cwd: work, encoding: 'utf8', timeout: 300000, maxBuffer: 8 * 1024 * 1024 })
  if (result.status !== 0) throw new Error(result.error?.message || result.stderr || result.stdout)
  console.log(result.stdout.slice(-1500))
}
try {
  flutter('create --empty --platforms web --project-name moboui_fallback .')
  await writeFile(join(work, 'lib', 'main.dart'), getExamples('flutter')[0].files['lib/main.dart'])
  flutter('build web --release --no-web-resources-cdn --base-href /flutter-fallback/')
  await cp(join(work, 'build', 'web'), resolve('public/flutter-fallback'), { recursive: true })
  console.log('Compiled Flutter fallback written to public/flutter-fallback')
} finally {
  if (dirname(resolve(work)) !== resolve(tmpdir()) || !basename(work).startsWith('moboui-flutter-fallback-')) throw new Error('Unsafe cleanup path')
  await rm(work, { recursive: true, force: true })
}
