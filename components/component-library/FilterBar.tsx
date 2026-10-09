'use client'

import React from 'react'
import { Search, X, SlidersHorizontal } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { Framework } from '@/types'
import { FrameworkBadge } from '../ui/FrameworkBadge'

export function FilterBar() {
  const { activeFramework, setActiveFramework, searchQuery, setSearchQuery } = useAppStore()

  const frameworks: Array<{ id: Framework | 'all', label: string }> = [
    { id: 'all', label: 'All Frameworks' },
    { id: 'flutter', label: 'Flutter' },
    { id: 'react-native', label: 'React Native' },
    { id: 'expo', label: 'Expo' },
  ]

  return (
    <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4 mb-8 pb-6 border-b border-zinc-200/80 dark:border-zinc-800/80">
      {/* Live search input */}
      <div className="relative flex-1 max-w-md">
        <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input 
          type="text" 
          placeholder="Search components by name or tag..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-10 pr-9 py-2 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent transition-colors shadow-subtle-sm"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
      
      {/* Framework Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
          {frameworks.map((fw) => {
            const isActive = activeFramework === fw.id
            return (
              <button
                key={fw.id}
                onClick={() => setActiveFramework(fw.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-subtle-sm font-semibold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                {fw.label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
