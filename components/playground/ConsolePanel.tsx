'use client'

import React, { useEffect, useRef } from 'react'
import { Terminal, Trash2, Info, AlertTriangle, AlertCircle, CheckCircle2 } from 'lucide-react'

interface ConsolePanelProps {
  logs: Array<{ type: 'info' | 'error' | 'warn' | 'system', message: string, timestamp: number }>;
  onClear?: () => void;
}

export function ConsolePanel({ logs, onClear }: ConsolePanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  return (
    <div className="h-44 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-950 text-zinc-300 font-mono text-[12px] flex flex-col">
      <div className="h-8 bg-zinc-900/90 flex items-center justify-between px-4 border-b border-zinc-800 select-none">
        <div className="flex items-center gap-2 text-zinc-400">
          <Terminal className="w-3.5 h-3.5" />
          <span className="font-semibold text-[11px] tracking-wider uppercase">Console Output</span>
          <span className="text-[10px] text-zinc-600">({logs.length})</span>
        </div>
        {onClear && logs.length > 0 && (
          <button 
            onClick={onClear} 
            className="text-[11px] text-zinc-500 hover:text-zinc-200 transition-colors flex items-center gap-1"
            title="Clear logs"
          >
            <Trash2 className="w-3 h-3" />
            <span>Clear</span>
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
        {logs.length === 0 ? (
          <div className="text-zinc-600 italic px-2 text-xs py-1">Ready. Logs and hot reload events will appear here.</div>
        ) : (
          logs.map((log, i) => (
            <div 
              key={i} 
              className={`px-2 py-1 rounded-md flex items-start gap-2 ${
                log.type === 'error' ? 'text-red-400 bg-red-950/20' : 
                log.type === 'warn' ? 'text-amber-400 bg-amber-950/20' : 
                log.type === 'system' ? 'text-sky-400' : 'text-zinc-300'
              }`}
            >
              <span className="text-zinc-600 text-[10px] mt-0.5 shrink-0 select-none">
                {new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
              <span className="break-all whitespace-pre-wrap leading-relaxed">{log.message}</span>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
