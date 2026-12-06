'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { CodeEditor } from './CodeEditor'
import { downloadBlob, isSafeProjectPath } from '@/lib/playground/storage'
import templates from '@/server/runtimes/android-build/templates.json'

export type AndroidProjectKind = keyof typeof templates
type Files = Record<string, string>
const button = 'rounded-lg border border-border px-3 py-2 text-sm hover:border-fuchsia-500 disabled:opacity-45'
const names = { java: 'Java + XML', kotlin: 'Kotlin + XML', compose: 'Jetpack Compose' }

export function AndroidProject({ kind, canBuild, busy, onBuild, onImport }: {
  kind: AndroidProjectKind
  canBuild: boolean
  busy: boolean
  onBuild: (files: Files) => void
  onImport: (archive: File) => void
}) {
  const [files, setFiles] = useState<Files>(templates[kind])
  const [loaded, setLoaded] = useState(false)
  const [active, setActive] = useState(Object.keys(templates[kind]).find(path => /MainActivity\./.test(path)) ?? 'settings.gradle.kts')
  const [newFile, setNewFile] = useState('')
  const [archive, setArchive] = useState<File>()
  const [message, setMessage] = useState('')
  const key = `moboui-android-project-v1:${kind}`

  useEffect(() => {
    try {
      const text = localStorage.getItem(key)
      if (text) {
        const draft = JSON.parse(text)
        if (draft && typeof draft === 'object' && !Array.isArray(draft)) {
          const entries = Object.entries(draft)
          if (entries.length > 0 && entries.length <= 50 && entries.every(([path, value]) => isSafeProjectPath(path) && typeof value === 'string')) {
            setFiles(draft as Files)
          }
        }
      }
    } catch { /* An invalid draft falls back to the starter. */ }
    setLoaded(true)
  }, [key])

  useEffect(() => {
    if (!loaded) return
    const timer = setTimeout(() => {
      try {
        const draft = JSON.stringify(files)
        if (draft.length > 500_000) throw new Error('Local draft exceeds 500 KB.')
        localStorage.setItem(key, draft)
      } catch { setMessage('This browser could not autosave the project. Export a ZIP to keep your work.') }
    }, 350)
    return () => clearTimeout(timer)
  }, [files, key, loaded])

  const current = Object.hasOwn(files, active) ? active : Object.keys(files)[0]

  async function exportZip() {
    try {
      const { default: JSZip } = await import('jszip')
      const zip = new JSZip()
      for (const [path, source] of Object.entries(files)) zip.file(path, source)
      downloadBlob(await zip.generateAsync({ type: 'blob' }), `moboui-${kind}.zip`)
    } catch { setMessage('The project ZIP could not be generated.') }
  }

  return (
    <section className="rounded-xl border border-border bg-[var(--card)] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{names[kind]} project</h2>
        <nav aria-label="Android starter projects" className="flex flex-wrap gap-2">
          {(Object.keys(names) as AndroidProjectKind[]).map(name => (
            <Link key={name} aria-current={name === kind ? 'page' : undefined} href={`/playground/${name}`} className={`${button} ${name === kind ? 'border-fuchsia-600 text-fuchsia-600' : ''}`}>
              {names[name]}
            </Link>
          ))}
        </nav>
      </div>
      <div className="grid overflow-hidden rounded-lg border border-border md:grid-cols-[17rem_minmax(0,1fr)]">
        <div className="space-y-2 border-border p-3 md:border-r">
          <ul className="max-h-56 space-y-1 overflow-auto">
            {Object.keys(files).map(path => <li key={path}>
              <button type="button" onClick={() => setActive(path)} aria-pressed={path === current} title={path}
                className={`w-full break-all rounded px-2 py-1.5 text-left font-mono text-xs hover:bg-zinc-500/10 ${path === current ? 'bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-400' : ''}`}>{path}</button>
            </li>)}
          </ul>
          <form className="space-y-2" onSubmit={event => {
            event.preventDefault()
            const path = newFile.trim()
            if (!isSafeProjectPath(path) || Object.hasOwn(files, path) || Object.keys(files).length >= 50) {
              setMessage('Choose a unique relative path. This editor supports up to 50 files.')
              return
            }
            setFiles(previous => ({ ...previous, [path]: '' }))
            setActive(path)
            setNewFile('')
            setMessage('')
          }}>
            <input value={newFile} onChange={event => setNewFile(event.target.value)} aria-label="New project file path"
              placeholder="Relative file path" className="w-full rounded border border-border bg-transparent p-2 text-xs" />
            <div className="flex flex-wrap gap-2">
              <button className={button} disabled={!newFile.trim()}>Add file</button>
              <button className={button} type="button" disabled={Object.keys(files).length < 2} onClick={() => {
                setFiles(previous => Object.fromEntries(Object.entries(previous).filter(([path]) => path !== current)))
              }}>Remove selected</button>
            </div>
          </form>
        </div>
        <div className="h-[26rem] min-w-0">
          <CodeEditor path={current} value={files[current]} onChange={source => setFiles(previous => ({ ...previous, [current]: source }))} />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className={`${button} bg-fuchsia-600 text-white`} disabled={!canBuild || busy} onClick={() => onBuild(files)}>Build and run</button>
        <button className={button} onClick={() => void exportZip()}>Export project</button>
      </div>
      <p className="mt-3 text-xs text-zinc-500">Builds use the Android host’s offline Gradle cache. Start a device with a configured Gradle worker to build and install. The editor provides syntax highlighting and Gradle reports compiler diagnostics.</p>
      <div className="mt-4 flex flex-wrap items-end gap-2">
        <label className="text-sm">Android Studio project ZIP
          <input type="file" accept=".zip" className="mt-2 block max-w-full text-xs" onChange={event => {
            const next = event.target.files?.[0]
            if (next && (!/\.zip$/i.test(next.name) || next.size > 16 * 1024 * 1024)) {
              setArchive(undefined)
              setMessage('Choose a Gradle project ZIP under 16 MiB.')
            } else {
              setArchive(next)
              setMessage('')
            }
          }} />
        </label>
        <button className={button} disabled={!canBuild || !archive || busy} onClick={() => archive && onImport(archive)}>Build uploaded ZIP</button>
      </div>
      {message && <p role="status" className="mt-3 text-sm text-zinc-500">{message}</p>}
    </section>
  )
}
