'use client'

import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { ArrowLeft, Camera, Home, Maximize2, RotateCw, Smartphone, Upload } from 'lucide-react'
import Link from 'next/link'
import { downloadBlob } from '@/lib/playground/storage'
import { AndroidProject, type AndroidProjectKind } from './AndroidProject'

interface Session {
  id: string
  state: 'PROVISIONING' | 'BOOTING' | 'READY' | 'INSTALLING' | 'RUNNING' | 'BUILDING' | 'ERROR'
  device: { name: string; api: number; abi: string }
  expiresAt: number
  bootMs?: number
  builds?: boolean
  artifact?: boolean
  buildMs?: number
  package?: { name: string; minimumApi: number | null; activity?: string; abi: string[] }
  logs: string[]
}

type Credentials = { owner: string; session: string; id: string }
const api = (process.env.NEXT_PUBLIC_PLAYGROUND_API_URL || 'http://localhost:4000').replace(/\/$/, '')
const apkLimit = 64 * 1024 * 1024
const button = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium hover:border-fuchsia-500 disabled:opacity-45'

class AndroidRequestError extends Error {
  constructor(public status: number, message: string) { super(message) }
}

async function request(path: string, init: RequestInit = {}, credentials?: Credentials) {
  const endpoint = new URL(api)
  if (endpoint.protocol !== 'https:' && !(endpoint.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(endpoint.hostname))) {
    throw new Error('Remote Android sessions require an HTTPS API URL.')
  }
  const headers = new Headers(init.headers)
  if (credentials) {
    headers.set('Authorization', `Bearer ${credentials.owner}`)
    headers.set('X-Android-Session', credentials.session)
  }
  const response = await fetch(`${api}/v1${path}`, {
    ...init, headers, cache: 'no-store', signal: init.signal ?? AbortSignal.timeout(90000),
  })
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null
    throw new AndroidRequestError(response.status, body?.error || `Android host returned HTTP ${response.status}.`)
  }
  return response
}

const sessionPath = (credentials: Credentials) => `/android/sessions/${credentials.id}`
const errorMessage = (error: unknown) => error instanceof Error ? error.message : 'Android host request failed.'

function point(event: PointerEvent<HTMLImageElement>) {
  const bounds = event.currentTarget.getBoundingClientRect()
  return {
    x: Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width)),
    y: Math.min(1, Math.max(0, (event.clientY - bounds.top) / bounds.height)),
  }
}

export function AndroidWorkspace({ project }: { project?: AndroidProjectKind }) {
  const [access, setAccess] = useState('')
  const [credentials, setCredentials] = useState<Credentials>()
  const [session, setSession] = useState<Session>()
  const [screen, setScreen] = useState('')
  const [file, setFile] = useState<File>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [streamError, setStreamError] = useState('')
  const [text, setText] = useState('')
  const [logcat, setLogcat] = useState('')
  const [paused, setPaused] = useState(false)
  const [zoom, setZoom] = useState(false)
  const active = useRef<Credentials | undefined>(undefined)
  const frameUrl = useRef('')
  const mounted = useRef(false)
  const display = useRef<HTMLDivElement>(null)
  const gesture = useRef<{ x: number; y: number; time: number } | undefined>(undefined)
  const ready = session?.state === 'READY' || session?.state === 'RUNNING'
  const displayReady = ready || session?.state === 'BUILDING'

  useEffect(() => {
    mounted.current = true
    function release() {
      const lease = active.current
      if (lease) void request(sessionPath(lease), { method: 'DELETE', keepalive: true }, lease).catch(() => {})
    }
    window.addEventListener('pagehide', release)
    return () => {
      mounted.current = false
      window.removeEventListener('pagehide', release)
      release()
      active.current = undefined
      if (frameUrl.current) URL.revokeObjectURL(frameUrl.current)
    }
  }, [])

  useEffect(() => {
    if (!credentials) return
    const controller = new AbortController()
    let timeout: ReturnType<typeof setTimeout>
    async function refresh(lease: Credentials) {
      try {
        const response = await request(sessionPath(lease), { signal: controller.signal }, lease)
        const data = await response.json() as Session
        if (!controller.signal.aborted) setSession(data)
      } catch (reason) {
        if (controller.signal.aborted) return
        setError(errorMessage(reason))
        if (reason instanceof AndroidRequestError && [401, 404].includes(reason.status)) {
          active.current = undefined
          setCredentials(undefined)
          setSession(undefined)
          return
        }
      }
      if (!controller.signal.aborted) timeout = setTimeout(() => void refresh(lease), 2200)
    }
    timeout = setTimeout(() => void refresh(credentials), 2200)
    return () => { controller.abort(); clearTimeout(timeout) }
  }, [credentials])

  useEffect(() => {
    if (!credentials || !displayReady || paused) return
    const controller = new AbortController()
    let timeout: ReturnType<typeof setTimeout>
    async function frame(lease: Credentials) {
      try {
        const result = await request(sessionPath(lease) + '/emulator/screenshot', {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(7000)]),
        }, lease)
        const blob = await result.blob()
        if (controller.signal.aborted) return
        const next = URL.createObjectURL(blob)
        setScreen(next)
        setStreamError('')
        if (frameUrl.current) URL.revokeObjectURL(frameUrl.current)
        frameUrl.current = next
      } catch (reason) {
        if (!controller.signal.aborted) setStreamError(errorMessage(reason))
      }
      if (!controller.signal.aborted) timeout = setTimeout(() => void frame(lease), 500)
    }
    void frame(credentials)
    return () => {
      controller.abort()
      clearTimeout(timeout)
    }
  }, [credentials, displayReady, paused])

  async function start() {
    setBusy(true)
    setError('')
    setScreen('')
    setStreamError('')
    setPaused(false)
    try {
      const response = await request('/auth', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ accessToken: access }),
      })
      const { token: owner } = await response.json() as { token: string }
      const created = await request('/android/sessions', { method: 'POST', headers: { Authorization: `Bearer ${owner}` } })
      const { token, ...data } = await created.json() as Session & { token: string }
      const lease = { owner, session: token, id: data.id }
      if (!mounted.current) {
        void request(sessionPath(lease), { method: 'DELETE', keepalive: true }, lease).catch(() => {})
        return
      }
      active.current = lease
      setCredentials(lease)
      setSession(data)
      setAccess('')
    } catch (reason) { setError(errorMessage(reason)) }
    finally { setBusy(false) }
  }

  async function stop() {
    if (!credentials) return
    setBusy(true)
    setError('')
    try {
      await request(sessionPath(credentials), { method: 'DELETE' }, credentials)
      active.current = undefined
      setCredentials(undefined)
      setSession(undefined)
      setLogcat('')
      setScreen('')
    } catch (reason) { setError(errorMessage(reason)) }
    finally { setBusy(false) }
  }

  function select(next?: File) {
    setError('')
    if (!next) return
    if (!/\.apk$/i.test(next.name) || next.size > apkLimit || next.size < 22) {
      setFile(undefined)
      setError('Choose a single .apk file under 64 MiB.')
      return
    }
    setFile(next)
  }

  async function action(path: string, init: RequestInit = { method: 'POST' }) {
    if (!credentials) return
    setBusy(true)
    setError('')
    try {
      const result = await request(sessionPath(credentials) + path, init, credentials)
      if (result.status === 202) setSession(await result.json() as Session)
      if (path === '/logs') setLogcat((await result.json() as { logcat: string }).logcat || 'No logs from an active application process.')
    } catch (reason) { setError(errorMessage(reason)) }
    finally { setBusy(false) }
  }

  function input(body: object) {
    void action('/emulator/input', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  }

  async function download(path: string, filename: string) {
    if (!credentials) return
    try {
      const response = await request(sessionPath(credentials) + path, {}, credentials)
      downloadBlob(await response.blob(), filename)
    } catch (reason) { setError(errorMessage(reason)) }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Link href="/playground" className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-fuchsia-600">
        <ArrowLeft size={16} /> Playground
      </Link>
      <header className="mb-7 mt-5">
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">Android emulator</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-500">{project ? 'Edit a native Android project and compile it with Gradle.' : 'Install a standalone APK on a disposable Android device.'} The screen below uses live Android screenshots. Native sessions require a configured Linux/KVM host and its access key.</p>
        {!project && <Link href="/playground/kotlin" className="mt-3 inline-block text-sm font-semibold text-fuchsia-600">Open the native Android project editor</Link>}
        <nav className="mt-3 flex gap-4 text-sm text-zinc-500" aria-label="Android host">
          <Link href="/emulator/devices" className="hover:text-fuchsia-600">Devices</Link>
          <Link href="/emulator/settings" className="hover:text-fuchsia-600">Host settings</Link>
        </nav>
      </header>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <section className="rounded-xl border border-border bg-[var(--card)] p-5">
            <h2 className="text-lg font-semibold">Device session</h2>
            <p className="my-3 text-sm text-zinc-500" role="status">
              {session ? `${session.state.toLowerCase()} · Android API ${session.device.api} · ${session.device.abi}${session.bootMs ? ` · booted in ${(session.bootMs / 1000).toFixed(1)}s` : ''}` : 'Disconnected'}
            </p>
            {session ? <button className={button} disabled={busy} onClick={() => void stop()}>End session</button> :
              <form className="flex flex-wrap items-end gap-3" onSubmit={event => { event.preventDefault(); void start() }}>
                <label className="text-sm">Host access key
                  <input autoComplete="off" type="password" value={access} onChange={event => setAccess(event.target.value)}
                    className="mt-2 block min-h-10 rounded-lg border border-border bg-transparent px-3" required />
                </label>
                <button className={`${button} bg-fuchsia-600 text-white`} disabled={busy}>Start Android</button>
              </form>}
            {error && <p className="mt-3 text-sm text-red-600 dark:text-red-400" role="alert">{error}</p>}
          </section>
          {project && <AndroidProject key={project} kind={project} canBuild={Boolean(ready && session?.builds)} busy={busy}
            onBuild={files => void action('/runtime/build', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ files }) })}
            onImport={archive => void action('/runtime/build', { method: 'POST', headers: { 'Content-Type': 'application/zip' }, body: archive })} />}
          {session?.artifact && <button className={button} onClick={() => void download('/runtime/apk', 'moboui-debug.apk')}>Download last built APK</button>}
          <section className="rounded-xl border border-border bg-[var(--card)] p-5">
            <h2 className="text-lg font-semibold">Install APK</h2>
            <label className="my-4 flex cursor-pointer flex-col items-center gap-3 rounded-lg border border-dashed border-border p-6 text-sm hover:border-fuchsia-500"
              onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); select(event.dataTransfer.files[0]) }}>
              <Upload size={20} />
              Choose or drop an APK
              <input type="file" accept=".apk" className="max-w-full text-xs" onChange={event => select(event.target.files?.[0])} />
            </label>
            {file && <p className="mb-3 break-all text-sm">{file.name} · {(file.size / 1024 / 1024).toFixed(1)} MiB</p>}
            <div className="flex flex-wrap gap-2">
              <button className={`${button} bg-fuchsia-600 text-white`} disabled={!ready || !file || busy}
                onClick={() => file && void action('/apk/install', { method: 'POST', body: file, headers: { 'Content-Type': 'application/vnd.android.package-archive' } })}>Install and launch</button>
              {session?.package && <>
                <button className={button} disabled={!ready || busy || !session.package.activity} onClick={() => void action('/apk/restart')}>Restart app</button>
                <button className={button} disabled={!ready || busy} onClick={() => void action('/apk/clear')}>Clear app data</button>
                <button className={button} disabled={!ready || busy} onClick={() => void action('/apk/uninstall')}>Uninstall</button>
              </>}
            </div>
            {session?.package && <p className="mt-3 break-all text-sm text-zinc-500">{session.package.name}
              {session.package.minimumApi !== null && ` · minimum API ${session.package.minimumApi}`}
              {session.package.abi.length > 0 && ` · ${session.package.abi.join(', ')}`}</p>}
          </section>
          <section className="rounded-xl border border-border bg-[var(--card)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">Android logs</h2>
              <button className={button} disabled={!ready || !session?.package || busy} onClick={() => void action('/logs', { method: 'GET' })}>Read app Logcat</button>
            </div>
            <pre className="mt-3 max-h-64 min-h-24 overflow-auto whitespace-pre-wrap rounded-lg bg-zinc-950 p-3 text-xs text-zinc-100">{[...(session?.logs ?? []), logcat].filter(Boolean).join('\n') || 'Device events will appear here.'}</pre>
          </section>
        </div>
        <section className="rounded-xl border border-border bg-[var(--card)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-semibold"><Smartphone size={20} /> Android screen</h2>
            <div className="flex flex-wrap gap-2">
              <button className={button} aria-label="Rotate device" title="Rotate device" disabled={!ready || busy} onClick={() => void action('/emulator/rotate')}><RotateCw size={17} /></button>
              <button className={button} aria-label="Download screenshot" title="Download screenshot" disabled={!displayReady} onClick={() => void download('/emulator/screenshot', 'moboui-android.png')}><Camera size={17} /></button>
              <button className={button} aria-pressed={zoom} disabled={!ready} onClick={() => setZoom(!zoom)}>Zoom</button>
              <button className={button} aria-label="Full screen" title="Full screen" disabled={!ready}
                onClick={() => void (document.fullscreenElement ? document.exitFullscreen() : display.current?.requestFullscreen())?.catch(reason => setError(errorMessage(reason)))}><Maximize2 size={17} /></button>
            </div>
          </div>
          <div ref={display} className="mt-4 flex min-h-[22rem] items-center justify-center overflow-auto rounded-xl bg-zinc-950 p-3 text-white">
            {screen && displayReady ?
              // The source is a temporary object URL containing the emulator screenshot.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={screen} alt="Current Android device screen" draggable={false}
                className={`touch-none select-none rounded-lg ${zoom ? 'w-full' : 'max-h-[70vh] max-w-full'}`}
                onPointerDown={event => { if (busy || paused || !ready || !event.isPrimary) return; event.currentTarget.setPointerCapture(event.pointerId); gesture.current = { ...point(event), time: Date.now() } }}
                onPointerCancel={() => { gesture.current = undefined }}
                onPointerUp={event => {
                  const start = gesture.current
                  gesture.current = undefined
                  if (!start || !event.isPrimary || paused) return
                  const end = point(event)
                  const kind = Math.hypot(end.x - start.x, end.y - start.y) > 0.025 ? 'swipe' : Date.now() - start.time >= 500 ? 'hold' : 'tap'
                  input({ kind, x: start.x, y: start.y, endX: end.x, endY: end.y })
                }} /> :
              <p className="text-sm text-zinc-400">{session ? 'Waiting for an Android frame…' : 'Start a device to see its display.'}</p>}
          </div>
          {streamError && <p role="status" className="mt-3 text-sm text-zinc-500">Screen connection retrying. {streamError}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <button className={button} disabled={!ready || busy} onClick={() => input({ kind: 'key', key: 'back' })}><ArrowLeft size={15} /> Back</button>
            <button className={button} disabled={!ready || busy} onClick={() => input({ kind: 'key', key: 'home' })}><Home size={15} /> Home</button>
            <button className={button} disabled={!ready || busy} onClick={() => input({ kind: 'key', key: 'recents' })}>Recents</button>
            <button className={button} disabled={!ready || busy} onClick={() => input({ kind: 'key', key: 'volumeUp' })}>Volume +</button>
            <button className={button} disabled={!ready || busy} onClick={() => input({ kind: 'key', key: 'volumeDown' })}>Volume −</button>
            <button className={button} disabled={!ready} onClick={() => setPaused(!paused)}>{paused ? 'Resume screen' : 'Pause screen'}</button>
          </div>
          <form className="mt-4 flex flex-wrap items-end gap-2" onSubmit={event => {
            event.preventDefault()
            if (text) { input({ kind: 'text', text }); setText('') }
          }}>
            <label className="grow text-sm">Text input
              <input value={text} onChange={event => setText(event.target.value)} maxLength={80} pattern={String.raw`[A-Za-z0-9 .,_\-]+`}
                disabled={!ready || busy} className="mt-2 block min-h-10 w-full rounded-lg border border-border bg-transparent px-3" />
            </label>
            <button className={button} disabled={!ready || busy || !text}>Send text</button>
          </form>
        </section>
      </div>
    </div>
  )
}
