'use client'

import React, { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Fuse from 'fuse.js'
import { Search, X, ChevronRight, Clock, CornerDownLeft, ArrowUp, ArrowDown } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

import { useAppStore } from '@/store/useAppStore'
import { components } from '@/data/components'
import { ComponentDefinition } from '@/types'
import { FrameworkBadge } from '../ui/FrameworkBadge'
import { Badge } from '../ui/Badge'

const fuse = new Fuse(components, {
  keys: ['name', 'description', 'category', 'tags'],
  threshold: 0.35,
})

export function CommandSearchModal() {
  const router = useRouter()
  const { isSearchOpen, setSearchOpen, searchQuery, setSearchQuery, recentSearches, addRecentSearch } = useAppStore()
  const [results, setResults] = useState<ComponentDefinition[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(!isSearchOpen)
      }
      if (e.key === 'Escape' && isSearchOpen) {
        setSearchOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isSearchOpen, setSearchOpen])

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50)
    } else {
      setSearchQuery('')
    }
  }, [isSearchOpen, setSearchQuery])

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setResults([])
    } else {
      setResults(fuse.search(searchQuery).map(res => res.item).slice(0, 6))
    }
    setSelectedIndex(0)
  }, [searchQuery])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isSearchOpen) return
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex(prev => (prev < results.length - 1 ? prev + 1 : prev))
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : prev))
      }
      if (e.key === 'Enter') {
        e.preventDefault()
        if (results[selectedIndex]) {
          handleSelect(results[selectedIndex])
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isSearchOpen, results, selectedIndex])

  const handleSelect = (component: ComponentDefinition) => {
    addRecentSearch(component.name)
    setSearchOpen(false)
    router.push(`/components/${component.slug}`)
  }

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center pt-20 sm:pt-28 px-4">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSearchOpen(false)}
          />

          {/* Modal */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-subtle-xl overflow-hidden flex flex-col max-h-[75vh]"
          >
            <div className="flex items-center px-4 py-3.5 border-b border-zinc-200 dark:border-zinc-800 gap-3">
              <Search className="w-4 h-4 text-zinc-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                className="flex-1 bg-transparent text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 outline-none"
                placeholder="Type a component name or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button 
                onClick={() => setSearchOpen(false)} 
                className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-2 flex-1 space-y-3">
              {results.length > 0 ? (
                <div>
                  <div className="text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider px-3 py-1">
                    Components ({results.length})
                  </div>
                  <ul className="space-y-1">
                    {results.map((comp, idx) => (
                      <li key={comp.slug}>
                        <button
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-colors ${
                            idx === selectedIndex 
                              ? 'bg-accent/10 text-accent font-medium' 
                              : 'text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                          }`}
                          onClick={() => handleSelect(comp)}
                          onMouseEnter={() => setSelectedIndex(idx)}
                        >
                          <div className="flex flex-col items-start gap-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-sm text-zinc-900 dark:text-white truncate">{comp.name}</span>
                              <Badge variant="outline" className="text-[10px] py-0">{comp.category}</Badge>
                            </div>
                            <span className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1">{comp.description}</span>
                          </div>
                          <div className="flex items-center gap-3 shrink-0 ml-3">
                            <div className="flex gap-1.5">
                              {comp.frameworks.map(fw => (
                                <FrameworkBadge key={fw} framework={fw} showLabel={false} />
                              ))}
                            </div>
                            <ChevronRight className={`w-4 h-4 ${idx === selectedIndex ? 'text-accent' : 'text-zinc-400'}`} />
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : searchQuery.trim() !== '' ? (
                <div className="text-center py-10 px-4">
                  <Search className="w-8 h-8 text-zinc-300 dark:text-zinc-700 mx-auto mb-2" />
                  <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">No components found</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Try searching for buttons, cards, modals, or forms</p>
                </div>
              ) : recentSearches.length > 0 ? (
                <div>
                  <div className="text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider px-3 py-1 flex items-center gap-1.5">
                    <Clock className="w-3 h-3" />
                    <span>Recent Searches</span>
                  </div>
                  <ul className="space-y-1">
                    {recentSearches.map((search, idx) => {
                      const comp = components.find(c => c.name.toLowerCase() === search.toLowerCase())
                      return (
                        <li key={idx}>
                          <button
                            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
                            onClick={() => {
                              if (comp) handleSelect(comp)
                              else setSearchQuery(search)
                            }}
                          >
                            <div className="flex items-center gap-2.5">
                              <Search className="w-3.5 h-3.5 text-zinc-400" />
                              <span>{search}</span>
                            </div>
                            {comp && <Badge variant="outline" className="text-[10px]">{comp.category}</Badge>}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ) : (
                <div className="text-center py-8 px-4 text-xs text-zinc-500 dark:text-zinc-400">
                  Search across 50+ components for Flutter, React Native, and Expo.
                </div>
              )}
            </div>

            {/* Keyboard hints footer */}
            <div className="flex items-center justify-between px-4 py-2 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 text-[11px] text-zinc-500 dark:text-zinc-400">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <ArrowUp className="w-3 h-3" /><ArrowDown className="w-3 h-3" /> Navigate
                </span>
                <span className="flex items-center gap-1">
                  <CornerDownLeft className="w-3 h-3" /> Select
                </span>
                <span>ESC to close</span>
              </div>
              <span className="font-mono">{components.length} components</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
