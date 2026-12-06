'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Bookmark, ArrowRight, SearchX, Sparkles } from 'lucide-react'
import { toast } from 'sonner'

import { components } from '@/data/components'
import { Card, CardContent } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { FrameworkBadge } from '../ui/FrameworkBadge'
import { Skeleton } from '../ui/Skeleton'
import { ComponentVisualPreview } from '../ui/ComponentVisualPreview'
import { useAppStore } from '@/store/useAppStore'

export function ComponentGrid() {
  const searchParams = useSearchParams()
  const category = searchParams.get('category') || 'all'
  const filter = searchParams.get('filter') || 'all'
  const { activeFramework, searchQuery, isFavorite, addFavorite, removeFavorite } = useAppStore()
  
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    const timer = setTimeout(() => setLoading(false), 200)
    return () => clearTimeout(timer)
  }, [category, filter, activeFramework, searchQuery])

  let filtered = components

  // Category filter
  if (category !== 'all') {
    filtered = filtered.filter(c => c.category === category)
  }
  
  // Favorites filter
  if (filter === 'favorites') {
    filtered = filtered.filter(c => isFavorite(c.slug))
  }

  // Framework filter
  if (activeFramework !== 'all') {
    filtered = filtered.filter(c => c.frameworks.some(framework => framework === activeFramework))
  }

  // Search query filter
  if (searchQuery.trim() !== '') {
    const q = searchQuery.toLowerCase().trim()
    filtered = filtered.filter(c => 
      c.name.toLowerCase().includes(q) || 
      c.description.toLowerCase().includes(q) ||
      c.tags.some(t => t.toLowerCase().includes(q))
    )
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-[280px] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 rounded-2xl flex flex-col p-3 shadow-subtle-sm">
            <Skeleton className="h-40 w-full rounded-xl mb-4" />
            <div className="px-2 flex flex-col gap-2">
              <Skeleton className="h-3 w-1/3" />
              <Skeleton className="h-5 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (filtered.length === 0) {
    return (
      <div className="text-center py-24 bg-zinc-50 dark:bg-zinc-900/30 rounded-2xl border border-zinc-200 dark:border-zinc-800 border-dashed">
        <div className="w-12 h-12 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mx-auto mb-3 text-zinc-400">
          <SearchX className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-1">No components found</h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
          We couldn't find any components matching your active filters. Try clearing your search query or switching categories.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <AnimatePresence mode="popLayout">
        {filtered.map((comp, idx) => {
          const fav = isFavorite(comp.slug)
          return (
            <motion.div
              key={comp.slug}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.3) }}
            >
              <div className="relative group h-full">
                <Link href={`/components/${comp.slug}`} className="block h-full">
                  <Card className="h-full flex flex-col overflow-hidden border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/60 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-200 shadow-subtle-sm group-hover:shadow-subtle-md group-hover:-translate-y-0.5">
                    <CardContent className="p-0 flex-1 flex flex-col">
                      {/* Visual Component Preview */}
                      <div className="h-44 bg-zinc-50 dark:bg-zinc-950/70 border-b border-zinc-100 dark:border-zinc-800/80 relative overflow-hidden flex items-center justify-center">
                        <ComponentVisualPreview component={comp} />
                      </div>

                      {/* Info */}
                      <div className="p-5 flex-1 flex flex-col">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-wider">
                            {comp.category}
                          </Badge>
                          {comp.isNew && (
                            <Badge variant="new" className="text-[10px]">NEW</Badge>
                          )}
                          {comp.isPopular && (
                            <Badge variant="popular" className="text-[10px]">HOT</Badge>
                          )}
                        </div>

                        <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-1.5 group-hover:text-accent transition-colors">
                          {comp.name}
                        </h3>

                        <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 mb-4 leading-relaxed">
                          {comp.description}
                        </p>

                        <div className="mt-auto pt-3 border-t border-zinc-100 dark:border-zinc-800/60 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {comp.frameworks.map(fw => (
                              <FrameworkBadge key={fw} framework={fw} showLabel={false} />
                            ))}
                          </div>
                          <span className="text-xs font-semibold text-accent inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                            Details <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>

                {/* Bookmark Favorite Button */}
                <button 
                  className="absolute top-3 right-3 z-20 p-1.5 rounded-lg bg-white/90 dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors shadow-subtle-sm"
                  onClick={(e) => {
                    e.preventDefault()
                    if (fav) {
                      removeFavorite(comp.slug)
                      toast.info(`Removed ${comp.name} from favorites`)
                    } else {
                      addFavorite(comp.slug)
                      toast.success(`Saved ${comp.name} to favorites`)
                    }
                  }}
                  aria-label="Bookmark component"
                >
                  <Bookmark className={`w-3.5 h-3.5 ${fav ? 'fill-accent text-accent' : ''}`} />
                </button>
              </div>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
