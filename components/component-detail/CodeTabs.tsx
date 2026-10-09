'use client'

import React, { useState } from 'react'
import { ExternalLink, Terminal, Copy, Check } from 'lucide-react'
import { ComponentDefinition } from '@/types'
import { CodeBlock } from '../ui/CodeBlock'
import { FrameworkBadge } from '../ui/FrameworkBadge'
import { Button } from '../ui/Button'

export function CodeTabs({ component }: { component: ComponentDefinition }) {
  const [activeTab, setActiveTab] = useState<string>(component.frameworks[0] || 'flutter')

  return (
    <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-zinc-950 overflow-hidden shadow-subtle-sm">
      <div className="flex flex-wrap items-center justify-between border-b border-zinc-200 dark:border-zinc-800 px-4 bg-zinc-50/50 dark:bg-zinc-900/40">
        <div className="flex gap-1 py-2">
          {component.frameworks.map(fw => (
            <button
              key={fw}
              onClick={() => setActiveTab(fw)}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl transition-all ${
                activeTab === fw 
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-subtle-sm border border-zinc-200 dark:border-zinc-700' 
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900'
              }`}
            >
              <FrameworkBadge framework={fw} showLabel={false} />
              <span className="capitalize">{fw.replace('-', ' ')}</span>
            </button>
          ))}
        </div>
        
        <div className="py-2 flex items-center gap-2">
          {activeTab === 'expo' && (
            <Button variant="ghost" size="sm" asChild className="text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white">
              <a 
                href={`https://snack.expo.dev/?code=${encodeURIComponent(component.code.expo || '')}`} 
                target="_blank" 
                rel="noreferrer"
                className="inline-flex items-center gap-1.5"
              >
                <span>Run in Expo Snack</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </Button>
          )}
          {activeTab === 'flutter' && (
            <Button variant="ghost" size="sm" asChild className="text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white">
              <a 
                href={`https://dartpad.dev/?code=${encodeURIComponent(component.code.flutter || '')}`} 
                target="_blank" 
                rel="noreferrer"
                className="inline-flex items-center gap-1.5"
              >
                <span>Run in DartPad</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </Button>
          )}
        </div>
      </div>

      <div className="bg-zinc-950">
        {activeTab === 'flutter' && component.code.flutter && (
          <CodeBlock code={component.code.flutter} language="dart" className="border-0 rounded-none" />
        )}
        {activeTab === 'react-native' && component.code.reactNative && (
          <CodeBlock code={component.code.reactNative} language="tsx" className="border-0 rounded-none" />
        )}
        {activeTab === 'expo' && component.code.expo && (
          <CodeBlock code={component.code.expo} language="tsx" className="border-0 rounded-none" />
        )}
      </div>
    </div>
  )
}
