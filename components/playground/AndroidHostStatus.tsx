'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

type Device = { id: string; name: string; api: number; width: number; height: number; density: number; abi: string }
type Host = { available: boolean; builds: boolean; devices: Device[] }
const api = (process.env.NEXT_PUBLIC_PLAYGROUND_API_URL || 'http://localhost:4000').replace(/\/$/, '')

export function AndroidHostStatus({ view }: { view: 'devices' | 'settings' }) {
  const [host, setHost] = useState<Host>()
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    async function check() {
      try {
        const response = await fetch(api + '/health', {
          cache: 'no-store', signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]),
        })
        if (!response.ok) throw new Error(`Host returned HTTP ${response.status}.`)
        const data = await response.json() as { native: Host }
        if (!controller.signal.aborted) setHost(data.native)
      } catch (reason) {
        if (controller.signal.aborted) return
        setError(reason instanceof Error ? reason.message : 'Android host is unreachable.')
      }
    }
    void check()
    return () => controller.abort()
  }, [attempt])

  return <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
    <Link href="/emulator" className="text-sm text-fuchsia-600 hover:underline">Android emulator</Link>
    <h1 className="mt-4 text-3xl font-bold tracking-tight">{view === 'devices' ? 'Android device profiles' : 'Android host settings'}</h1>
    {view === 'settings' && <dl className="my-5 space-y-3 text-sm">
      <div className="flex flex-wrap gap-x-3"><dt className="font-semibold">API endpoint</dt><dd className="break-all">{api}</dd></div>
      <div className="flex gap-3"><dt className="font-semibold">Android runtime</dt><dd>{host ? host.available ? 'Configured' : 'Disabled' : 'Unknown'}</dd></div>
      <div className="flex gap-3"><dt className="font-semibold">Gradle worker</dt><dd>{host ? host.builds ? 'Configured' : 'Disabled' : 'Unknown'}</dd></div>
      <div className="flex gap-3"><dt className="font-semibold">Screen transport</dt><dd>Authenticated PNG screenshots</dd></div>
    </dl>}
    <p role="status" className="my-4 text-sm text-zinc-500">{error || (host ? host.available ? 'The host reports native Android configured.' : 'The native runtime is disabled on this host.' : 'Checking the Android host…')}</p>
    <button className="rounded-lg border border-border px-3 py-2 text-sm hover:border-fuchsia-500" onClick={() => {
      setError('')
      setHost(undefined)
      setAttempt(count => count + 1)
    }}>Refresh host status</button>
    {view === 'devices' && host?.devices.map(device => <article key={device.id} className="mt-5 rounded-xl border border-border p-5">
      <h2 className="text-lg font-semibold">{device.name}</h2>
      <p className="mt-2 text-sm text-zinc-500">API {device.api} · {device.abi} · {device.width} × {device.height} · {device.density} dpi</p>
      <Link href="/emulator" className="mt-4 inline-block rounded-lg bg-fuchsia-600 px-3 py-2 text-sm font-semibold text-white">Open emulator</Link>
    </article>)}
  </section>
}
