'use client'

import { createPortal } from 'react-dom'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { Smartphone, RotateCw, Camera, Copy, Code2, X, RotateCcw, Maximize2 } from 'lucide-react'
import { toast } from 'sonner'

export const devices = [
  { id: 'iphone15', name: 'iPhone 15 Pro', width: 393, height: 852, platform: 'ios', notch: 'island' },
  { id: 'iphonese', name: 'iPhone SE', width: 375, height: 667, platform: 'ios', notch: 'none' },
  { id: 'pixel8', name: 'Pixel 8', width: 412, height: 915, platform: 'android', notch: 'hole' },
  { id: 'galaxys24', name: 'Galaxy S24', width: 360, height: 780, platform: 'android', notch: 'hole' },
  { id: 'androidsmall', name: 'Small Android', width: 320, height: 640, platform: 'android', notch: 'none' },
  { id: 'ipadmini', name: 'iPad Mini', width: 768, height: 1024, platform: 'ios', notch: 'none' },
  { id: 'foldable', name: 'Foldable', width: 673, height: 841, platform: 'android', notch: 'hole' },
] as const

function IsolatedContent({ children, dark }: { children: ReactNode; dark: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const [mount, setMount] = useState<ShadowRoot | null>(null)
  useEffect(() => {
    if (!host.current) return
    const root = host.current.shadowRoot ?? host.current.attachShadow({ mode: 'open' })
    document.querySelectorAll('style,link[rel="stylesheet"]').forEach(style => root.appendChild(style.cloneNode(true)))
    const reset = document.createElement('style')
    reset.textContent = ':host{display:block;height:100%;font-family:Inter,system-ui,sans-serif}*,*::before,*::after{box-sizing:border-box}button,input,select,textarea{font:inherit}button{cursor:pointer}button:disabled{cursor:not-allowed}button:focus-visible,input:focus-visible{outline:2px solid #c026d3;outline-offset:2px}'
    root.appendChild(reset)
    setMount(root)
  }, [])
  return <div ref={host} className="h-full">{mount && createPortal(<div className={`${dark ? 'dark' : ''} h-full`} style={{ color: dark ? '#fafafa' : '#18181b', background: dark ? '#18181b' : '#fafafa' }}>{children}</div>, mount)}</div>
}

const control = 'rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900'

export function DeviceEmulator({ title, children, code, compact = false }: { title: string; children: ReactNode; code?: string; compact?: boolean }) {
  const [deviceId, setDeviceId] = useState('iphone15')
  const [landscape, setLandscape] = useState(false)
  const [dark, setDark] = useState(false)
  const [platform, setPlatform] = useState('ios')
  const [zoom, setZoom] = useState(1)
  const [textScale, setTextScale] = useState(1)
  const [rtl, setRtl] = useState(false)
  const [offline, setOffline] = useState(false)
  const [safeArea, setSafeArea] = useState(false)
  const [bounds, setBounds] = useState(false)
  const [ripples, setRipples] = useState(true)
  const [tap, setTap] = useState<{ x: number; y: number } | null>(null)
  const [codeOpen, setCodeOpen] = useState(false)
  const [reset, setReset] = useState(0)
  const [availableWidth, setAvailableWidth] = useState(420)
  const [keyboard, setKeyboard] = useState(false)
  const target = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null)
  const canvas = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const device = devices.find(d => d.id === deviceId) ?? devices[0]
  const width = landscape ? device.height : device.width
  const height = landscape ? device.width : device.height
  const scale = Math.min((availableWidth - 32) / (width + 20), compact ? 0.6 : 0.72) * zoom
  useEffect(() => {
    const requested = new URLSearchParams(location.search).get('device')
    if (devices.some(d => d.id === requested)) setDeviceId(requested!)
    if (!canvas.current) return
    const observer = new ResizeObserver(entries => setAvailableWidth(entries[0].contentRect.width))
    observer.observe(canvas.current)
    return () => observer.disconnect()
  }, [])
  function selectDevice(value: string) {
    setDeviceId(value)
    setPlatform(devices.find(d => d.id === value)?.platform ?? 'ios')
    const url = new URL(location.href); url.searchParams.set('device', value); history.replaceState(null, '', url)
  }
  async function screenshot() {
    if (!frame.current) return
    try {
      const { toPng } = await import('html-to-image')
      const data = await toPng(frame.current, { pixelRatio: 2, cacheBust: true })
      const link = document.createElement('a'); link.download = `${title.toLowerCase().replace(/\W+/g, '-')}.png`; link.href = data; link.click()
    } catch { toast.error('Screenshot could not be captured. Try a local preview without external media.') }
  }
  function typeKey(value: string) {
    const input = target.current
    if (!input) return
    const setter = Object.getOwnPropertyDescriptor(input instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, 'value')?.set
    setter?.call(input, value === '⌫' ? input.value.slice(0, -1) : `${input.value}${value}`)
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }))
    input.focus()
  }
  return <div className="w-full min-w-0" data-testid="device-emulator">
    {!compact && <div className="mb-4 flex flex-wrap items-center gap-2">
      <label className="sr-only" htmlFor={`device-${title}`}>Device</label>
      <select id={`device-${title}`} aria-label="Device" className={control} value={deviceId} onChange={e => selectDevice(e.target.value)}>{devices.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
      <button className={control} onClick={() => setLandscape(v => !v)} aria-label="Rotate device"><RotateCw size={16} /></button>
      <button className={control} onClick={() => setDark(v => !v)}>{dark ? 'Light preview' : 'Dark preview'}</button>
      <button className={control} onClick={() => { setReset(v => v + 1); setKeyboard(false) }} aria-label="Reset preview"><RotateCcw size={16} /></button>
      <button className={control} onClick={() => void screenshot()} aria-label="Download screenshot"><Camera size={16} /></button>
      {code && <button className={control} onClick={() => setCodeOpen(v => !v)} aria-pressed={codeOpen}><Code2 size={16} className="inline mr-2" />Code</button>}
    </div>}
    <div className="flex flex-col gap-5 lg:flex-row">
      <div ref={canvas} className="min-w-0 flex-1 overflow-auto rounded-2xl bg-zinc-100 p-4 dark:bg-zinc-950">
        <div className="mx-auto relative" style={{ width: (width + 20) * scale, height: (height + 20) * scale }}>
          <div ref={frame} data-platform={platform} className="absolute left-0 top-0 overflow-hidden border-[10px] border-zinc-900 bg-zinc-900 shadow-xl" style={{ width: width + 20, height: height + 20, transform: `scale(${scale})`, transformOrigin: 'top left', borderRadius: platform === 'ios' ? 44 : 28 }}>
            <div className={`relative flex h-full flex-col ${dark ? 'bg-zinc-900 text-white' : 'bg-zinc-50 text-zinc-900'}`} dir={rtl ? 'rtl' : 'ltr'}>
              <div className="relative flex h-12 shrink-0 items-center justify-between px-7 text-xs font-semibold"><span>9:41</span><span aria-label="Full signal and battery">▥ ▰</span>{device.notch !== 'none' && <div className="absolute left-1/2 top-2 -translate-x-1/2 rounded-full bg-black" style={{ width: device.notch === 'island' ? 106 : 12, height: device.notch === 'island' ? 27 : 12 }} />}</div>
              {offline && <div role="status" className="bg-zinc-700 px-4 py-2 text-center text-sm text-white">Offline preview · local interactions remain available</div>}
              <div className="relative min-h-0 flex-1 overflow-auto" style={{ fontSize: 16 * textScale }} onFocusCapture={event => {
                const element = event.nativeEvent.composedPath().find(node => node instanceof HTMLInputElement || node instanceof HTMLTextAreaElement)
                if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) { target.current = element; setKeyboard(true) }
              }} onPointerDown={event => {
                if (!ripples) return
                const rect = event.currentTarget.getBoundingClientRect()
                setTap({ x: (event.clientX - rect.left) / scale, y: (event.clientY - rect.top) / scale })
                setTimeout(() => setTap(null), 500)
              }}>
                <IsolatedContent key={reset} dark={dark}><div className="min-h-full p-5" style={{ zoom: textScale }}>{children}</div></IsolatedContent>
                {safeArea && <div className="pointer-events-none absolute inset-0 border-y-[22px] border-fuchsia-500/20" />}
                {bounds && <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: 'linear-gradient(#71717a33 1px,transparent 1px),linear-gradient(90deg,#71717a33 1px,transparent 1px)', backgroundSize: '16px 16px' }} />}
                {tap && <span className="pointer-events-none absolute h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-fuchsia-600 bg-fuchsia-600/20" style={{ left: tap.x, top: tap.y }} />}
              </div>
              {keyboard && <div className="shrink-0 bg-zinc-200 p-2 text-zinc-900" aria-label="Simulated keyboard"><div className="mb-2 flex justify-between text-xs"><span>Simulated keyboard</span><button onClick={() => setKeyboard(false)}>Dismiss</button></div>{['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map(row => <div key={row} className="mb-1 flex justify-center gap-1">{row.split('').map(key => <button key={key} className="min-h-9 min-w-6 rounded bg-white px-2" onMouseDown={event => event.preventDefault()} onClick={() => typeKey(key)}>{key}</button>)}</div>)}<div className="flex justify-center gap-2"><button className="rounded bg-white px-14 py-2" onMouseDown={event => event.preventDefault()} onClick={() => typeKey(' ')}>space</button><button className="rounded bg-white px-4 py-2" onMouseDown={event => event.preventDefault()} onClick={() => typeKey('⌫')}>⌫</button></div></div>}
              <div className="flex h-7 shrink-0 items-center justify-center">{platform === 'ios' ? <div className={`h-1 w-28 rounded ${dark ? 'bg-white' : 'bg-zinc-900'}`} /> : <span className="text-sm tracking-[30px]">◁ ○ □</span>}</div>
            </div>
          </div>
        </div>
      </div>
      {!compact && <aside className="w-full space-y-4 text-sm lg:w-52">
        <p className="text-xs leading-relaxed text-zinc-500">Interactive web twin. Device frames simulate viewport sizes. Use the playground to execute supported code in a web runtime; native APIs need your own development environment.</p>
        <label className="block">Platform style<select className={`${control} mt-1 w-full`} value={platform} onChange={e => setPlatform(e.target.value)}><option value="ios">iOS</option><option value="android">Android</option></select></label>
        <label className="block">Zoom · {Math.round(zoom * 100)}%<input className="mt-2 w-full accent-fuchsia-600" aria-label="Preview zoom" type="range" min="0.5" max="1.5" step="0.1" value={zoom} onChange={e => setZoom(Number(e.target.value))} /></label>
        <button className={control} onClick={() => setZoom(1)}><Maximize2 className="mr-2 inline" size={14} />Fit to screen</button>
        <label className="block">Text scale · {Math.round(textScale * 100)}%<input aria-label="Text scale" className="mt-2 w-full accent-fuchsia-600" type="range" min="1" max="1.6" step="0.1" value={textScale} onChange={e => setTextScale(Number(e.target.value))} /></label>
        {([['RTL direction', rtl, setRtl], ['Offline state', offline, setOffline], ['Touch indicators', ripples, setRipples], ['Safe areas', safeArea, setSafeArea], ['Layout grid', bounds, setBounds]] as const).map(([label, value, setter]) => <label key={label} className="flex items-center justify-between gap-2"><span>{label}</span><input type="checkbox" className="accent-fuchsia-600" checked={value} onChange={e => setter(e.target.checked)} /></label>)}
        <details className="rounded-lg border p-3"><summary>Accessibility checks</summary><p className="mt-2 text-xs leading-relaxed">Test at 160% text scale and in RTL. Interactive examples use labeled controls and 44px minimum primary touch targets. Check custom colors in Theme Studio.</p></details>
      </aside>}
    </div>
    {codeOpen && code && <div className="mt-4 rounded-xl border"><button className="m-2 inline-flex items-center gap-2 p-2 text-sm" onClick={() => { void navigator.clipboard.writeText(code).then(() => toast.success('Code copied')).catch(() => toast.error('Clipboard unavailable')) }}><Copy size={14} />Copy source</button><pre className="max-h-96 overflow-auto border-t p-4 text-xs"><code>{code}</code></pre><p className="px-4 pb-3 text-xs text-zinc-500">Edit and execute this source in the playground. Preview controls adjust the web twin independently.</p></div>}
  </div>
}

export function EmulatorButton({ title, children, code, className = '' }: { title: string; children: ReactNode; code?: string; className?: string }) {
  const [open, setOpen] = useState(false)
  useEffect(() => { if (new URLSearchParams(location.search).get('emulator') === 'open') setOpen(true) }, [])
  function changeOpen(value: boolean) {
    setOpen(value)
    const url = new URL(location.href)
    if (value) url.searchParams.set('emulator', 'open'); else url.searchParams.delete('emulator')
    history.replaceState(null, '', url)
  }
  return <Dialog.Root open={open} onOpenChange={changeOpen}><Dialog.Trigger asChild><button className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium text-fuchsia-600 ${className}`}><Smartphone size={16} />Emulator</button></Dialog.Trigger><Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm" /><Dialog.Content className="fixed inset-2 z-[90] overflow-y-auto rounded-2xl border bg-white p-4 text-zinc-900 shadow-2xl dark:bg-zinc-900 dark:text-zinc-100 sm:inset-6 sm:p-6"><div className="mb-5 flex items-start justify-between gap-4"><div><Dialog.Title className="text-xl font-semibold">{title}</Dialog.Title><Dialog.Description className="mt-1 text-sm text-zinc-500">Inspect a responsive, interactive web twin in a device frame.</Dialog.Description></div><Dialog.Close aria-label="Close emulator" className="rounded-lg border p-2"><X size={20} /></Dialog.Close></div><DeviceEmulator title={title} code={code}>{children}</DeviceEmulator></Dialog.Content></Dialog.Portal></Dialog.Root>
}
