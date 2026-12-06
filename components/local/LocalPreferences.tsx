'use client'

import { useEffect } from 'react'
import { useTheme } from 'next-themes'
import { toast } from 'sonner'
import { useLocalData } from '@/lib/local-data'
import { useAppStore } from '@/store/useAppStore'

/** Keeps local preferences applied without importing dashboard rendering code. */
export function LocalPreferences() {
  const settings = useLocalData(state => state.settings)
  const { setTheme } = useTheme()
  useEffect(() => { setTheme(settings.theme) }, [settings.theme, setTheme])
  useEffect(() => { useAppStore.getState().setActiveFramework(settings.defaultFramework); useAppStore.getState().setActiveDevice(settings.defaultDevice.startsWith('iphone') || settings.defaultDevice === 'ipadmini' ? 'iphone' : 'android') }, [settings.defaultFramework, settings.defaultDevice])
  useEffect(() => {
    const root = document.documentElement
    root.dataset.motion = settings.animations ? 'enabled' : 'reduced'
    root.style.setProperty('--accent-intensity', String(settings.accentIntensity / 100))
    root.style.setProperty('--editor-font-size', `${settings.editorFontSize}px`)
  }, [settings.animations, settings.accentIntensity, settings.editorFontSize])
  useEffect(() => { const report = () => toast.error('Browser storage is unavailable or full. Download a backup to keep your work.', { id: 'local-storage-error' }); window.addEventListener('moboui-storage-error', report); return () => window.removeEventListener('moboui-storage-error', report) }, [])
  return <style>{`html[data-motion="reduced"] *,html[data-motion="reduced"] *::before,html[data-motion="reduced"] *::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}html{--color-accent-subtle:color-mix(in srgb,#c026d3 calc(var(--accent-intensity,1)*10%),transparent)}.dark{--color-accent-subtle:color-mix(in srgb,#c026d3 calc(var(--accent-intensity,1)*16%),transparent)}`}</style>
}
