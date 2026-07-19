'use client'

import React, { useState, useEffect } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { components } from '@/data/components'
import { Framework } from '@/types'
import { FrameworkBadge } from '@/components/ui/FrameworkBadge'
import { io, Socket } from 'socket.io-client'
import { LiveEmulator } from '@/components/playground/LiveEmulator'
import { ConsolePanel } from '@/components/playground/ConsolePanel'
import { FlutterEditor } from '@/components/playground/FlutterEditor'
import Editor from '@monaco-editor/react'

let socket: Socket | null = null;

export default function PlaygroundPage() {
  const { activeFramework, setActiveFramework, playgroundCode, setPlaygroundCode, activeDevice, setActiveDevice } = useAppStore()
  const [selectedComponent, setSelectedComponent] = useState(components[0].slug)
  const fw = activeFramework === 'all' ? 'expo' : activeFramework

  const [emulatorStatus, setEmulatorStatus] = useState<'starting' | 'running' | 'error' | 'stopped'>('stopped')
  const [emulatorUrl, setEmulatorUrl] = useState<string | undefined>(undefined)
  const [logs, setLogs] = useState<Array<{ type: 'info' | 'error' | 'warn' | 'system', message: string, timestamp: number }>>([])

  const comp = components.find(c => c.slug === selectedComponent) || components[0]
  
  // Connect to the backend WebSockets emulator server
  useEffect(() => {
    socket = io('http://localhost:4000')

    socket.on('connect', () => {
      setLogs(prev => [...prev, { type: 'system', message: 'Connected to local Emulator Engine', timestamp: Date.now() }])
      setEmulatorStatus('starting')
      socket?.emit('start_session', { framework: fw })
    })

    socket.on('session_started', (data) => {
      setEmulatorStatus('running')
      setEmulatorUrl(data.url || 'http://localhost:8081') // mock URL for now
      setLogs(prev => [...prev, { type: 'system', message: `Session started for ${fw}`, timestamp: Date.now() }])
    })

    socket.on('error', (err) => {
      setEmulatorStatus('error')
      setLogs(prev => [...prev, { type: 'error', message: err.message, timestamp: Date.now() }])
    })

    return () => {
      if (socket) {
        socket.disconnect()
      }
    }
  }, [fw])
  
  // Set default code when component changes
  useEffect(() => {
    if (fw === 'expo' && comp.code.expo) {
      setPlaygroundCode('expo', comp.code.expo)
    } else if (fw === 'react-native' && comp.code.reactNative) {
      setPlaygroundCode('react-native', comp.code.reactNative)
    } else if (fw === 'flutter' && comp.code.flutter) {
      setPlaygroundCode('flutter', comp.code.flutter)
    }
  }, [selectedComponent, fw, setPlaygroundCode, comp])

  // Broadcast code changes over WebSocket
  const handleCodeChange = (newCode: string) => {
    setPlaygroundCode(fw, newCode)
    if (socket && emulatorStatus === 'running') {
      const filePath = fw === 'flutter' ? 'lib/main.dart' : 'App.tsx'
      socket.emit('update_file', { filePath, content: newCode })
    }
  }

  return (
    <div className="flex h-full w-full overflow-hidden">
      {/* Panel 1: Sidebar */}
      <div className="w-64 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex flex-col h-full hidden md:flex">
        <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex flex-col gap-2">
          {['expo', 'react-native', 'flutter'].map(f => (
            <button
              key={f}
              onClick={() => setActiveFramework(f as Framework)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${fw === f ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-white' : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:text-white hover:bg-zinc-50 dark:bg-zinc-900/50'}`}
            >
              <FrameworkBadge framework={f as Framework} showLabel={false} />
              <span className="capitalize">{f.replace('-', ' ')}</span>
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {components.map(c => (
            <button
              key={c.slug}
              onClick={() => setSelectedComponent(c.slug)}
              className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-colors ${selectedComponent === c.slug ? 'bg-accent/10 text-accent font-medium' : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-200 hover:bg-zinc-50 dark:bg-zinc-900'}`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Panel 2: Editor & Console */}
      <div className="flex-1 flex flex-col h-full border-r border-zinc-200 dark:border-zinc-800 bg-[#1E1E1E]">
        <div className="h-10 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 flex items-center px-4">
          <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">{fw === 'flutter' ? 'lib/main.dart' : 'App.tsx'}</span>
        </div>
        <div className="flex-1 overflow-hidden relative">
           {(fw === 'expo' || fw === 'react-native') && (
             <Editor
               height="100%"
               defaultLanguage="typescript"
               theme="vs-dark"
               value={playgroundCode[fw]}
               onChange={(val) => handleCodeChange(val || '')}
               options={{ minimap: { enabled: false }, fontSize: 14 }}
             />
           )}
           {fw === 'flutter' && (
             // Assuming FlutterEditor accepts onChange if we want it to work similarly, 
             // but we'll stick to Monaco Editor for consistency here
             <Editor
               height="100%"
               defaultLanguage="dart"
               theme="vs-dark"
               value={playgroundCode.flutter}
               onChange={(val) => handleCodeChange(val || '')}
               options={{ minimap: { enabled: false }, fontSize: 14 }}
             />
           )}
        </div>
        {/* Console Panel */}
        <ConsolePanel logs={logs} />
      </div>

      {/* Panel 3: Live Preview Engine */}
      <div className="w-[400px] h-full bg-white dark:bg-zinc-950 flex flex-col hidden lg:flex">
        <div className="h-10 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 flex justify-between items-center px-4">
           <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">Live Preview</span>
           <select 
             className="bg-transparent text-sm text-zinc-600 dark:text-zinc-400 outline-none"
             value={activeDevice}
             onChange={e => setActiveDevice(e.target.value as any)}
           >
             <option value="iphone">iPhone 15 Pro</option>
             <option value="android">Pixel 8</option>
           </select>
        </div>
        <div className="flex-1 flex items-center justify-center p-4 bg-zinc-50 dark:bg-zinc-900/30 overflow-hidden">
           <LiveEmulator 
             status={emulatorStatus}
             url={emulatorUrl}
             device={activeDevice as any}
           />
        </div>
      </div>
    </div>
  )
}
