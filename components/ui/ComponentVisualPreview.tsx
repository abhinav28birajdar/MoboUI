'use client'

import React, { useState } from 'react'
import { 
  Send, 
  Check, 
  Heart, 
  Sliders, 
  Bell, 
  Search, 
  ChevronRight, 
  Sparkles, 
  User, 
  Lock, 
  Calendar,
  ToggleLeft,
  ToggleRight,
  Eye,
  Layers
} from 'lucide-react'
import { Badge } from './Badge'
import { ComponentDefinition } from '@/types'

export function ComponentVisualPreview({ component }: { component: ComponentDefinition }) {
  const [toggle, setToggle] = useState(true)
  const [activeSegment, setActiveSegment] = useState(0)

  // Customized visual mini-preview depending on slug or category
  const slug = component.slug.toLowerCase()
  const cat = component.category.toLowerCase()

  if (slug.includes('button') || cat === 'buttons') {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-4 gap-2.5 select-none">
        <button className="px-4 py-2 rounded-xl bg-accent text-white text-xs font-semibold shadow-subtle-sm flex items-center gap-2 hover:bg-accent-hover transition-transform active:scale-95">
          <Send className="w-3.5 h-3.5" />
          <span>Tap Action</span>
        </button>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-zinc-200 dark:bg-zinc-800 text-[11px] font-medium text-zinc-800 dark:text-zinc-200">
            Secondary
          </span>
          <span className="px-2.5 py-1 rounded-lg border border-zinc-300 dark:border-zinc-700 text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
            Outline
          </span>
        </div>
      </div>
    )
  }

  if (slug.includes('card') || cat === 'cards') {
    return (
      <div className="w-full h-full flex items-center justify-center p-3 select-none">
        <div className="w-full max-w-[220px] rounded-xl border border-zinc-200 dark:border-zinc-700/80 bg-white dark:bg-zinc-800/80 p-3 shadow-subtle-sm">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-accent/20 text-accent flex items-center justify-center text-xs font-bold">
              UI
            </div>
            <div>
              <p className="text-xs font-bold text-zinc-900 dark:text-white leading-tight">Card Pattern</p>
              <p className="text-[10px] text-zinc-400">Mobile Native</p>
            </div>
          </div>
          <p className="text-[10px] text-zinc-500 dark:text-zinc-400 line-clamp-1 mb-2">
            Elevated surface with tactile feedback
          </p>
          <div className="flex items-center justify-between text-[10px] pt-1.5 border-t border-zinc-100 dark:border-zinc-700">
            <span className="text-accent font-semibold">View Detail</span>
            <ChevronRight className="w-3 h-3 text-zinc-400" />
          </div>
        </div>
      </div>
    )
  }

  if (slug.includes('input') || slug.includes('form') || cat === 'forms') {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-4 gap-2.5 select-none max-w-[240px] mx-auto">
        <div className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800/90 px-3 py-1.5 flex items-center gap-2 shadow-subtle-sm">
          <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <span className="text-xs text-zinc-400">Search items...</span>
        </div>
        <div className="w-full flex items-center justify-between px-1">
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">Enabled Switch</span>
          <button 
            onClick={(e) => { e.preventDefault(); setToggle(!toggle); }}
            className={`w-8 h-4.5 rounded-full p-0.5 transition-colors ${toggle ? 'bg-accent' : 'bg-zinc-400 dark:bg-zinc-600'}`}
          >
            <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${toggle ? 'translate-x-3.5' : 'translate-x-0'}`} />
          </button>
        </div>
      </div>
    )
  }

  if (cat === 'navigation') {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-4 gap-3 select-none">
        <div className="w-full max-w-[210px] rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 p-1 flex shadow-subtle-sm">
          {['Home', 'Feed', 'Profile'].map((item, idx) => (
            <button
              key={item}
              onClick={(e) => { e.preventDefault(); setActiveSegment(idx); }}
              className={`flex-1 py-1 text-[10px] font-semibold rounded-lg transition-colors ${
                activeSegment === idx 
                  ? 'bg-zinc-100 dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs' 
                  : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <span className="w-2 h-2 rounded-full bg-accent animate-ping" />
          <span className="text-[11px]">Tab Bar Preview</span>
        </div>
      </div>
    )
  }

  if (cat === 'feedback' || slug.includes('modal') || slug.includes('alert')) {
    return (
      <div className="w-full h-full flex items-center justify-center p-4 select-none">
        <div className="w-full max-w-[210px] rounded-xl border border-emerald-500/30 bg-emerald-500/10 dark:bg-emerald-500/10 p-3 shadow-subtle-sm">
          <div className="flex items-center gap-2 mb-1">
            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="text-xs font-bold text-emerald-900 dark:text-emerald-200">Changes Saved</span>
          </div>
          <p className="text-[10px] text-emerald-700 dark:text-emerald-300 leading-tight">
            Syncing across your local workspace.
          </p>
        </div>
      </div>
    )
  }

  // Fallback for media, data-display, typography, layout, gestures
  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4 gap-2 select-none">
      <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
        <Layers className="w-5 h-5" />
      </div>
      <div className="flex items-center gap-1.5">
        <Badge variant="outline" className="text-[10px] py-0">{component.category}</Badge>
        <span className="text-[10px] font-mono text-zinc-500">MOBOUI</span>
      </div>
    </div>
  )
}
