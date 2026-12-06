'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertTriangle, Loader2, Maximize, RotateCcw, RotateCw, Smartphone } from 'lucide-react'
import type { PreviewAdapter, PreviewSnapshot } from '@/lib/playground/types'
import { DeviceConnection } from './DeviceConnection'

const devices = {
  iphone: { name: 'iPhone 15', width: 393, height: 852, os: 'iOS' },
  se: { name: 'iPhone SE', width: 375, height: 667, os: 'iOS' },
  pixel: { name: 'Pixel 8', width: 412, height: 915, os: 'Android' },
  galaxy: { name: 'Galaxy S24', width: 360, height: 780, os: 'Android' },
}

export function LiveEmulator({ adapter, snapshot, onReload }: {
  adapter: PreviewAdapter | null; snapshot: PreviewSnapshot; onReload: () => void
}) {
  const [device, setDevice] = useState<keyof typeof devices>('iphone')
  const [landscape, setLandscape] = useState(false)
  const [fullScreen, setFullScreen] = useState(false)
  const [sample, setSample] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const frameRef = useCallback((frame: HTMLIFrameElement | null) => adapter?.attachFrame(frame), [adapter])
  const spec = devices[device]
  const width = landscape ? spec.height : spec.width
  const height = landscape ? spec.width : spec.height
  const busy = ['compiling', 'starting', 'reloading'].includes(snapshot.status)
  useEffect(() => { if (snapshot.url || busy) setSample(false) }, [snapshot.url, busy])
  useEffect(() => {
    const changed = () => setFullScreen(document.fullscreenElement === panelRef.current)
    document.addEventListener('fullscreenchange', changed)
    return () => document.removeEventListener('fullscreenchange', changed)
  }, [])
  async function toggleFullscreen() {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await panelRef.current?.requestFullscreen()
  }
  return <div ref={panelRef} className="flex h-full min-h-0 flex-col bg-zinc-50 dark:bg-zinc-950" data-testid="preview-panel">
    <div className="flex min-h-12 flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-950">
      <label className="flex items-center gap-2 text-sm"><Smartphone size={16} className="text-zinc-500" />
        <select aria-label="Preview device" value={device} onChange={event => setDevice(event.target.value as keyof typeof devices)} className="rounded-md border border-zinc-200 bg-transparent px-2 py-1 dark:border-zinc-700">
          {Object.entries(devices).map(([key, item]) => <option key={key} value={key} className="bg-white text-zinc-900 dark:bg-zinc-900 dark:text-white">{item.name} · {item.os}</option>)}
        </select>
      </label>
      <div className="flex gap-1 text-zinc-500">
        <button aria-label="Rotate device" aria-pressed={landscape} title="Rotate device" onClick={() => setLandscape(value => !value)} className="rounded-md p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800"><RotateCw size={16} /></button>
        <button aria-label="Refresh preview" title="Restart preview" disabled={!snapshot.url || busy} onClick={onReload} className="rounded-md p-2 hover:bg-zinc-100 disabled:opacity-30 dark:hover:bg-zinc-800"><RotateCcw size={16} /></button>
        <button aria-label={fullScreen ? 'Exit full screen' : 'Full screen preview'} title="Full screen preview" onClick={() => void toggleFullscreen().catch(() => setFullScreen(false))} className="rounded-md p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800"><Maximize size={16} /></button>
      </div>
    </div>
    <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-2 text-xs text-zinc-500 dark:border-zinc-800"><span>Web preview · {width} × {height}</span><span>Device size only</span></div>
    <div className="relative min-h-0 flex-1 overflow-auto p-4">
      <div style={{ width: width + 24, height: height + 24 }} className="relative mx-auto shrink-0">
        <div style={{ width: width + 24, height: height + 24 }} className={`absolute left-0 top-0 border-[12px] border-zinc-800 bg-white shadow-xl ${device === 'se' ? 'rounded-[28px]' : 'rounded-[42px]'}`}>
          <div className="relative h-full w-full overflow-hidden rounded-[28px] bg-white text-zinc-900">
            {snapshot.url && <iframe key={snapshot.srcDoc ? snapshot.revision : snapshot.url} ref={frameRef} src={snapshot.srcDoc ? undefined : snapshot.url} srcDoc={snapshot.srcDoc} title="Live application preview" className="h-full w-full border-0" sandbox={snapshot.srcDoc ? 'allow-scripts' : 'allow-scripts allow-same-origin allow-forms'} referrerPolicy="no-referrer" />}
            {sample && !snapshot.url && <iframe src="/flutter-fallback/index.html" title="Bundled Flutter sample, independent of editor code" className="h-full w-full border-0" sandbox="allow-scripts allow-same-origin" />}
            {!snapshot.url && !sample && <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
              {busy ? <Loader2 size={32} className="animate-spin text-accent" /> : snapshot.status === 'failed' ? <AlertTriangle size={32} className="text-red-500" /> : <Smartphone size={32} className="text-zinc-400" />}
              <p className="text-lg font-semibold">{busy ? 'Preparing your application' : snapshot.status === 'failed' ? 'Preview unavailable' : 'Your app runs here'}</p>
              <p className="text-sm leading-relaxed text-zinc-500">{snapshot.error || (busy ? 'Waiting for the runtime to confirm its first render.' : 'Choose an example and press Run. Your code executes in an isolated preview.')}</p>
            </div>}
          </div>
        </div>
      </div>
      {busy && snapshot.url && <div className="absolute bottom-4 flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm shadow-sm dark:border-zinc-700 dark:bg-zinc-900"><Loader2 size={14} className="animate-spin" /><span>{snapshot.status === 'starting' ? 'Waiting for application…' : 'Updating application…'}</span></div>}
    </div>
    {adapter?.framework === 'flutter' && snapshot.status === 'failed' && !snapshot.url && <div className="border-t border-border p-3 text-xs"><button className="rounded border border-border p-2 text-sm" onClick={() => setSample(value => !value)}>{sample ? 'Close sample' : 'Open bundled Flutter sample'}</button><p className="mt-2 text-zinc-500">{sample ? 'Running a precompiled Flutter counter. This sample does not reflect editor changes.' : 'The bundled sample runs without the compiler. Editing your own Dart still requires the build service.'}</p></div>}
    {snapshot.error && snapshot.url && <p role="alert" className="max-h-32 overflow-auto border-t border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-600 dark:text-red-400">{snapshot.error}</p>}
    {snapshot.deviceUrl && adapter?.framework === 'expo' && !['idle', 'stopped'].includes(snapshot.status) && <DeviceConnection url={snapshot.deviceUrl} />}
    <p className="border-t border-zinc-200 px-4 py-3 text-xs leading-relaxed text-zinc-500 dark:border-zinc-800">{snapshot.srcDoc ? 'Built-in React Native Web preview. Expo Go supports additional Expo packages.' : adapter?.framework === 'expo' ? 'Expo web preview and Expo Go device connection.' : adapter?.framework === 'flutter' ? 'Flutter Web compiled by your isolated build service.' : 'React Native Web. Native-only packages require an Android host.'} iOS and Android frames do not emulate native APIs.</p>
  </div>
}
