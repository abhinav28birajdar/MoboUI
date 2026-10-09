'use client'

import React, { useState } from 'react'
import { Smartphone, Monitor, Moon, Sun, Copy, Check, Sparkles, Send, Sliders } from 'lucide-react'
import { CopyToClipboard } from 'react-copy-to-clipboard'
import { toast } from 'sonner'

import { EmulatorFrame } from '../ui/EmulatorFrame'
import { Button } from '../ui/Button'
import { ComponentDefinition } from '@/types'
import { ComponentVisualPreview } from '../ui/ComponentVisualPreview'
import { Badge } from '../ui/Badge'

export function ComponentPreview({ component }: { component: ComponentDefinition }) {
  const [device, setDevice] = useState<'iphone' | 'android'>('iphone')
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [interactionCount, setInteractionCount] = useState(0)
  const [toggleState, setToggleState] = useState(true)

  return (
    <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/60 p-6 md:p-10 flex flex-col shadow-subtle-sm">
      {/* Top Device & Theme Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-zinc-100 dark:border-zinc-800/80">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            Interactive Live Sandbox
          </Badge>
          <span className="text-xs text-zinc-500">· Click elements inside device to test</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Device switch */}
          <div className="flex bg-zinc-100 dark:bg-zinc-800/90 rounded-xl p-1 border border-zinc-200 dark:border-zinc-700/60">
            <button
              onClick={() => setDevice('iphone')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                device === 'iphone' ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-subtle-sm font-semibold' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>iOS</span>
            </button>
            <button
              onClick={() => setDevice('android')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                device === 'android' ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-subtle-sm font-semibold' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Android</span>
            </button>
          </div>

          {/* Theme switch */}
          <div className="flex bg-zinc-100 dark:bg-zinc-800/90 rounded-xl p-1 border border-zinc-200 dark:border-zinc-700/60">
            <button
              onClick={() => setTheme('dark')}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                theme === 'dark' ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-subtle-sm' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
              }`}
              title="Dark Theme"
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setTheme('light')}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                theme === 'light' ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-subtle-sm' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
              }`}
              title="Light Theme"
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
      
      {/* Device viewport preview - strictly NO gradients */}
      <div className="flex justify-center py-6 relative">
        <EmulatorFrame device={device} theme={theme} className="shadow-subtle-xl">
          {/* Header */}
          <div className="pt-8 px-6 pb-3 border-b border-zinc-200/40 dark:border-zinc-800/60 flex items-center justify-between text-xs">
            <span className="font-semibold text-zinc-500">{component.name}</span>
            <Badge variant="new" className="text-[9px] py-0">v2.0</Badge>
          </div>

          {/* Main interactive screen */}
          <div className="p-6 flex-1 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-6">
              {/* Rendered Visual Component */}
              <div className="p-6 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-100/60 dark:bg-zinc-900/60 shadow-subtle-sm flex flex-col items-center justify-center min-h-[160px]">
                <ComponentVisualPreview component={component} />
              </div>

              {/* Interactive test trigger */}
              <div className="p-4 rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50 dark:bg-zinc-900/40 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300">Test Touch Reaction</span>
                  <span className="text-accent font-mono text-[11px] font-bold">{interactionCount} taps</span>
                </div>

                <button
                  onClick={() => {
                    setInteractionCount(c => c + 1)
                    toast.success('Haptic tap registered')
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold shadow-subtle-sm active:scale-95 transition-transform flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3 h-3" />
                  <span>Simulate Gesture</span>
                </button>
              </div>
            </div>

            {/* Bottom device info */}
            <div className="pt-4 border-t border-zinc-200/40 dark:border-zinc-800/60 text-center text-[10px] text-zinc-500">
              {device === 'iphone' ? 'Apple iOS Human Interface' : 'Material Design 3 Engine'}
            </div>
          </div>
        </EmulatorFrame>
      </div>
    </div>
  )
}
