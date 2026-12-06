'use client'
import { useEffect, useRef, useState } from 'react'
export function DeviceConnection({ url }: { url: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let cancelled = false
    void import('qrcode').then(async ({ default: QRCode }) => {
      if (!cancelled && canvas.current) await QRCode.toCanvas(canvas.current, url, { width: 160, margin: 2, color: { dark: '#18181b', light: '#ffffff' } })
    }).catch(() => setError('QR generation failed. Use the device link below.'))
    return () => { cancelled = true }
  }, [url])
  return <details className="border-t border-border p-3 text-sm"><summary className="cursor-pointer">Open on your device</summary><div className="mt-3 flex flex-wrap items-center gap-3"><canvas ref={canvas} aria-label="QR code for the Expo Go project" className="rounded-lg" /><div className="min-w-0 flex-1"><p className="text-xs leading-6 text-zinc-500">Scan with a compatible Expo Go app. Native package support depends on the Expo SDK. Keep this playground session running.</p><a href={url} className="mt-2 inline-block underline">Open Expo Go link</a>{error && <p role="alert">{error}</p>}</div></div></details>
}
