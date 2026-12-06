'use client'

import { useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { CodeBlock } from '@/components/ui/CodeBlock'
import { ComponentVisualPreview, type PreviewControls } from '@/components/ui/ComponentVisualPreview'
import { EmulatorButton } from '@/components/emulator/DeviceEmulator'
import type { ComponentDefinition } from '@/types'

export function CodeTabs({ component, controls = {} }: { component: ComponentDefinition; controls?: PreviewControls }) {
  const [framework, setFramework] = useState<'expo' | 'react-native' | 'flutter'>('expo')
  const [compare, setCompare] = useState(false)
  const [file, setFile] = useState('component')
  const raw = framework === 'flutter' ? component.code.flutter : framework === 'expo' ? component.code.expo : component.code.reactNative
  const code = (raw ?? '').replaceAll('Continue', controls.label || 'Continue')
  const current = file === 'usage' ? framework === 'flutter' ? '// Save this complete example as lib/main.dart, then run:\nflutter run -d chrome' : '// Save the complete example as App.tsx, then run:\nnpx expo start --web' : code
  function download() { const anchor = document.createElement('a'); anchor.href = URL.createObjectURL(new Blob([current], { type: 'text/plain' })); anchor.download = framework === 'flutter' ? 'main.dart' : 'App.tsx'; anchor.click(); URL.revokeObjectURL(anchor.href) }
  return <div className="overflow-hidden rounded-2xl border" id="code">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b p-3">
      <div className="flex flex-wrap gap-1">{(['expo', 'react-native', 'flutter'] as const).map(fw => <button key={fw} onClick={() => setFramework(fw)} className={`min-h-10 rounded-lg px-3 text-sm ${framework === fw ? 'bg-fuchsia-600/10 text-fuchsia-600' : ''}`} aria-pressed={framework === fw}>{fw === 'react-native' ? 'React Native' : fw === 'expo' ? 'Expo' : 'Flutter'}</button>)}</div>
      <EmulatorButton title={component.name} code={code}><ComponentVisualPreview component={component} controls={controls} /></EmulatorButton>
    </div>
    <div className="flex flex-wrap items-center gap-3 border-b px-4 py-2 text-xs"><button className="min-h-9" onClick={() => setFile('component')}>{framework === 'flutter' ? 'main.dart' : 'App.tsx'}</button><button className="min-h-9" onClick={() => setFile('usage')}>Usage</button><button className="min-h-9" onClick={() => setCompare(!compare)}>{compare ? 'Single framework' : 'Compare RN / Flutter'}</button><button className="min-h-9" onClick={download}>Download file</button><button className="min-h-9" onClick={() => { void navigator.clipboard.writeText(`Implement this accessible ${component.name} pattern for ${framework}. Preserve 44px touch targets, labels, disabled states and responsive spacing.\n\n${code}`).then(() => toast.success('AI prompt copied')).catch(() => toast.error('Clipboard unavailable')) }}>Copy as AI prompt</button><Link href={`/playground/${framework}?component=${component.slug}`} className="min-h-9 py-2">Open in Playground</Link></div>
    {compare ? <div className="grid min-w-0 gap-px lg:grid-cols-2"><CodeBlock code={component.code.reactNative ?? ''} language="tsx" /><CodeBlock code={component.code.flutter ?? ''} language="dart" /></div> : <div className="max-h-[600px] overflow-auto"><CodeBlock code={current} language={framework === 'flutter' ? 'dart' : 'tsx'} className="rounded-none border-0" /></div>}
  </div>
}
