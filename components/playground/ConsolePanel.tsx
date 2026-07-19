'use client'

import React, { useEffect, useRef } from 'react'

interface ConsolePanelProps {
  logs: Array<{ type: 'info' | 'error' | 'warn' | 'system', message: string, timestamp: number }>;
}

export function ConsolePanel({ logs }: ConsolePanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  return (
    <div className="h-48 border-t border-zinc-200 dark:border-zinc-800 bg-[#1E1E1E] text-zinc-300 font-mono text-[13px] flex flex-col">
      <div className="h-8 bg-zinc-900 flex items-center px-4 border-b border-zinc-800">
        <span className="text-zinc-400 font-medium text-xs tracking-wider uppercase">Console</span>
      </div>
      <div className="flex-1 overflow-y-auto p-2">
        {logs.length === 0 ? (
          <div className="text-zinc-600 italic px-2">Waiting for output...</div>
        ) : (
          logs.map((log, i) => (
            <div key={i} className={`px-2 py-1 flex items-start gap-2 ${
              log.type === 'error' ? 'text-red-400 bg-red-900/10' : 
              log.type === 'warn' ? 'text-yellow-400' :
              log.type === 'system' ? 'text-blue-400' : 'text-zinc-300'
            }`}>
              <span className="text-zinc-600 text-[10px] mt-[3px] shrink-0">
                {new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
              <span className="break-all whitespace-pre-wrap">{log.message}</span>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
