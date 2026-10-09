import React from 'react'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import Link from 'next/link'
import { ArrowLeft, Terminal, Sparkles } from 'lucide-react'

export default function PlaygroundLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-white dark:bg-zinc-950">
      <header className="flex-shrink-0 h-14 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between px-4 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md z-40">
        <div className="flex items-center gap-3">
          <Link 
            href="/" 
            className="flex items-center gap-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors px-2 py-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to MOBOUI</span>
          </Link>
          <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800" />
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-accent text-white flex items-center justify-center text-[10px] font-bold">
              <Terminal className="w-3 h-3" />
            </div>
            <span className="font-bold text-xs text-zinc-900 dark:text-white">Live Playground</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[11px] font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Simulator Engine Ready</span>
          </div>
          <ThemeToggle />
        </div>
      </header>
      <main className="flex-1 overflow-hidden">{children}</main>
    </div>
  )
}
