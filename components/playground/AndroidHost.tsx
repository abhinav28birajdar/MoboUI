'use client'

import dynamic from 'next/dynamic'
import { useCallback, useMemo, useState } from 'react'

const Emulator = dynamic(() => import('android-emulator-webrtc/dist/index').then(module => module.Emulator), {
  ssr: false,
  loading: () => <p className="p-6">Loading the Android streaming client…</p>,
})

export function AndroidHost() {
  const gateway = process.env.NEXT_PUBLIC_ANDROID_GATEWAY_URL?.replace(/\/$/, '')
  const [token, setToken] = useState('')
  const [connected, setConnected] = useState(false)
  const [status, setStatus] = useState('Disconnected')
  const [error, setError] = useState('')
  const unauthorized = useCallback(() => { setConnected(false); setError('The Android host rejected authorization. Refresh your host session.'); }, [])
  const auth = useMemo(() => ({ authHeader: (): Record<string, string> => token ? { Authorization: `Bearer ${token}` } : {}, unauthorized }), [token, unauthorized])
  async function connect() {
    if (!gateway) return
    setError(''); setStatus('Checking host')
    try {
      const url = new URL(gateway)
      if (url.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(url.hostname)) throw new Error('Remote Android hosts must use HTTPS.')
      const response = await fetch(`${gateway}/api/v1/emulator/status`, { headers: auth.authHeader(), signal: AbortSignal.timeout(10000) })
      if (!response.ok) throw new Error(`Android host returned HTTP ${response.status}.`)
      const state = await response.json() as { booted?: boolean }
      if (!state.booted) throw new Error('Android is not booted. Check the host and KVM diagnostics.')
      setStatus('Connecting stream'); setConnected(true)
    } catch (reason) { setStatus('Unavailable'); setError(reason instanceof Error ? reason.message : 'Host connection failed.') }
  }
  return <section className="mt-12 rounded-2xl border border-border p-6">
    <h2 className="text-2xl font-semibold">Connect your Android host</h2>
    <p className="mt-3 max-w-3xl text-sm leading-7 text-zinc-500">Optional native device streaming through the open-source Android Emulator WebRTC client. Your administrator must provision a Linux/KVM emulator, install your APK, and expose an authenticated gateway. This connection does not compile or install the editor project.</p>
    {!gateway ? <p className="mt-4 text-sm">No Android host configured. Set NEXT_PUBLIC_ANDROID_GATEWAY_URL and rebuild to enable streaming. The three web playgrounds work independently.</p> : <>
      <div className="mt-5 flex flex-wrap items-end gap-3">
        <label className="text-sm">Host access token (memory only)<input type="password" autoComplete="off" value={token} onChange={event => setToken(event.target.value)} disabled={connected} className="mt-2 block min-h-11 rounded-lg border border-border bg-transparent px-3" /></label>
        <button className="min-h-11 rounded-lg border border-border px-4 text-sm" onClick={() => connected ? (setConnected(false), setStatus('Disconnected')) : void connect()}>{connected ? 'Disconnect stream' : 'Connect host'}</button>
        <span role="status" className="py-3 text-sm">{status}</span>
      </div>
      <p className="mt-3 text-xs text-zinc-500">The host must authorize both REST and WebSocket connections. Its administrator manages device allocation and cleanup; disconnecting here closes only the stream.</p>
      {connected && <div className="mt-6 h-[640px] max-w-[400px] overflow-hidden rounded-2xl bg-black"><Emulator uri={gateway} auth={auth} width={360} height={640} muted onStateChange={setStatus} onError={(reason: unknown) => { setError(reason instanceof Error ? reason.message : 'Android stream failed. Check gateway signaling and network connectivity.'); setStatus('Failed') }} /></div>}
    </>}
    {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
  </section>
}
