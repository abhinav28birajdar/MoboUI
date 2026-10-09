'use client'

import React, { useState, useEffect } from 'react'
import { Search, Terminal, Smartphone, Play, RotateCcw, Copy, Check, ExternalLink } from 'lucide-react'
import { CopyToClipboard } from 'react-copy-to-clipboard'
import { toast } from 'sonner'
import Editor from '@monaco-editor/react'

import { useAppStore } from '@/store/useAppStore'
import { components } from '@/data/components'
import { Framework } from '@/types'
import { FrameworkBadge } from '@/components/ui/FrameworkBadge'
import { LiveEmulator } from '@/components/playground/LiveEmulator'
import { ConsolePanel } from '@/components/playground/ConsolePanel'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'

export default function PlaygroundPage() {
  const { 
    activeFramework, 
    setActiveFramework, 
    playgroundCode, 
    setPlaygroundCode, 
    activeDevice, 
    setActiveDevice 
  } = useAppStore()

  const [selectedComponentSlug, setSelectedComponentSlug] = useState(components[0].slug)
  const [componentSearch, setComponentSearch] = useState('')
  const [copied, setCopied] = useState(false)

  const fw = activeFramework === 'all' ? 'expo' : activeFramework

  const [emulatorStatus, setEmulatorStatus] = useState<'starting' | 'running' | 'error' | 'stopped'>('stopped')
  const [emulatorUrl, setEmulatorUrl] = useState<string | undefined>(undefined)
  const [logs, setLogs] = useState<Array<{ type: 'info' | 'error' | 'warn' | 'system', message: string, timestamp: number }>>([
    { type: 'system', message: 'MOBOUI In-Browser IDE initialized', timestamp: Date.now() },
  ])

  const comp = components.find(c => c.slug === selectedComponentSlug) || components[0]
  
  // Set default code when component or framework changes
  useEffect(() => {
    if (fw === 'expo' && comp.code.expo) {
      setPlaygroundCode('expo', comp.code.expo)
    } else if (fw === 'react-native' && comp.code.reactNative) {
      setPlaygroundCode('react-native', comp.code.reactNative)
    } else if (fw === 'flutter' && comp.code.flutter) {
      setPlaygroundCode('flutter', comp.code.flutter)
    }
    setLogs(prev => [...prev, { 
      type: 'info', 
      message: `Loaded ${comp.name} for ${fw}`, 
      timestamp: Date.now() 
    }])
  }, [selectedComponentSlug, fw, setPlaygroundCode, comp])

  const handleCodeChange = (newCode: string) => {
    setPlaygroundCode(fw, newCode)
  }

  const handleCopy = () => {
    setCopied(true)
    toast.success('Snippet copied to clipboard!')
    setTimeout(() => setCopied(false), 2000)
  }

  const filteredComponents = components.filter(c => 
    c.name.toLowerCase().includes(componentSearch.toLowerCase()) ||
    c.category.toLowerCase().includes(componentSearch.toLowerCase())
  )

  const activeCode = playgroundCode[fw] || (
    fw === 'flutter' ? comp.code.flutter || '' :
    fw === 'react-native' ? comp.code.reactNative || '' :
    comp.code.expo || ''
  )

  return (
    <div className="flex h-full w-full overflow-hidden bg-white dark:bg-zinc-950">
      {/* Panel 1: Sidebar with component selector */}
      <div className="w-64 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex flex-col h-full hidden md:flex shrink-0">
        {/* Framework Selector Pills */}
        <div className="p-3 border-b border-zinc-200 dark:border-zinc-800">
          <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2 px-1">
            Framework Target
          </div>
          <div className="grid grid-cols-3 gap-1 bg-zinc-100 dark:bg-zinc-900 p-1 rounded-xl">
            {(['expo', 'react-native', 'flutter'] as Framework[]).map(f => (
              <button
                key={f}
                onClick={() => setActiveFramework(f)}
                className={`py-1.5 text-xs font-semibold rounded-lg capitalize transition-all ${
                  fw === f 
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-subtle-sm' 
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                {f === 'react-native' ? 'RN' : f}
              </button>
            ))}
          </div>
        </div>

        {/* Component Search */}
        <div className="p-2 border-b border-zinc-200 dark:border-zinc-800">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search components..."
              value={componentSearch}
              onChange={(e) => setComponentSearch(e.target.value)}
              className="w-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>
        </div>

        {/* Component List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {filteredComponents.map(c => {
            const isSelected = selectedComponentSlug === c.slug
            return (
              <button
                key={c.slug}
                onClick={() => setSelectedComponentSlug(c.slug)}
                className={`w-full text-left px-3 py-2 text-xs rounded-xl transition-colors flex items-center justify-between ${
                  isSelected 
                    ? 'bg-accent/10 text-accent font-bold' 
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900'
                }`}
              >
                <span className="truncate">{c.name}</span>
                <span className="text-[10px] font-mono text-zinc-400 capitalize">{c.category}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Panel 2: Editor & Console */}
      <div className="flex-1 flex flex-col h-full border-r border-zinc-200 dark:border-zinc-800 bg-[#1e1e1e] min-w-0">
        <div className="h-10 border-b border-zinc-800 bg-zinc-900 flex items-center justify-between px-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-mono text-zinc-300 font-semibold">
              {fw === 'flutter' ? 'lib/main.dart' : 'App.tsx'}
            </span>
            <Badge variant="outline" className="text-[10px] py-0 border-zinc-700 text-zinc-400">
              {comp.name}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <CopyToClipboard text={activeCode} onCopy={handleCopy}>
              <button className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 transition-colors">
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </CopyToClipboard>

            {fw === 'expo' && (
              <a 
                href={`https://snack.expo.dev/?code=${encodeURIComponent(activeCode)}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 transition-colors"
              >
                <span>Expo Snack</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}

            {fw === 'flutter' && (
              <a 
                href={`https://dartpad.dev/?code=${encodeURIComponent(activeCode)}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 transition-colors"
              >
                <span>DartPad</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>

        {/* Monaco Editor Canvas */}
        <div className="flex-1 overflow-hidden relative">
          <Editor
            height="100%"
            defaultLanguage={fw === 'flutter' ? 'dart' : 'typescript'}
            language={fw === 'flutter' ? 'dart' : 'typescript'}
            theme="vs-dark"
            value={activeCode}
            onChange={(val) => handleCodeChange(val || '')}
            options={{ 
              minimap: { enabled: false }, 
              fontSize: 13,
              lineNumbers: 'on',
              lineHeight: 20,
              scrollBeyondLastLine: false,
              fontFamily: 'var(--font-jetbrains-mono)',
            }}
          />
        </div>

        {/* Interactive Console Panel */}
        <ConsolePanel logs={logs} onClear={() => setLogs([])} />
      </div>

      {/* Panel 3: Live Preview Device Showcase */}
      <div className="w-[380px] lg:w-[420px] h-full bg-white dark:bg-zinc-950 flex flex-col hidden lg:flex shrink-0">
        <div className="h-10 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 flex justify-between items-center px-4">
          <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Native Viewport</span>
          <select 
            className="bg-transparent text-xs text-zinc-600 dark:text-zinc-400 font-medium outline-none cursor-pointer"
            value={activeDevice}
            onChange={e => setActiveDevice(e.target.value as any)}
          >
            <option value="iphone" className="bg-white dark:bg-zinc-900">Apple iPhone 15</option>
            <option value="android" className="bg-white dark:bg-zinc-900">Google Pixel 8</option>
          </select>
        </div>

        <div className="flex-1 flex items-center justify-center p-4 bg-zinc-50/50 dark:bg-zinc-900/30 overflow-hidden">
          <LiveEmulator 
            status={emulatorStatus}
            url={emulatorUrl}
            device={activeDevice as any}
            activeComponent={comp}
            framework={fw}
          />
        </div>
      </div>
    </div>
  )
}
