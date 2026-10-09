'use client'

import React from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Bookmark, Sparkles, Layers } from 'lucide-react'

import { SectionLabel } from '../ui/SectionLabel'
import { Button } from '../ui/Button'
import { components } from '@/data/components'
import { FrameworkBadge } from '../ui/FrameworkBadge'
import { Badge } from '../ui/Badge'
import { Card, CardContent } from '../ui/Card'
import { ComponentVisualPreview } from '../ui/ComponentVisualPreview'
import { useAppStore } from '@/store/useAppStore'
import { toast } from 'sonner'
import { fadeInUp, staggerContainer } from '../ui/motion-variants'

export function FeaturedComponents() {
  const featured = components.filter(c => c.isPopular || c.isFeatured).slice(0, 6)
  const { isFavorite, addFavorite, removeFavorite } = useAppStore()

  return (
    <section className="py-24 bg-white dark:bg-zinc-950 border-b border-zinc-200/80 dark:border-zinc-800/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center mb-16">
          <SectionLabel className="mb-4 inline-block">Curated Library</SectionLabel>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-zinc-900 dark:text-white mb-4 tracking-tight">
            Everything you need to ship.
          </h2>
          <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            Professionally designed, highly accessible, and endlessly customizable mobile patterns. Copy the code into Flutter or React Native with zero friction.
          </p>
        </div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-14"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          variants={staggerContainer}
        >
          {featured.map((comp) => {
            const fav = isFavorite(comp.slug)
            return (
              <motion.div key={comp.slug} variants={fadeInUp}>
                <div className="relative group h-full">
                  <Link href={`/components/${comp.slug}`} className="block h-full">
                    <Card className="h-full flex flex-col overflow-hidden border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/60 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-200 shadow-subtle-sm group-hover:shadow-subtle-md group-hover:-translate-y-0.5">
                      <CardContent className="p-0 flex-1 flex flex-col">
                        {/* Visual Preview Container */}
                        <div className="h-44 bg-zinc-50 dark:bg-zinc-950/70 border-b border-zinc-100 dark:border-zinc-800/80 relative overflow-hidden flex items-center justify-center">
                          <ComponentVisualPreview component={comp} />
                        </div>

                        {/* Content Area */}
                        <div className="p-5 flex-1 flex flex-col">
                          <div className="flex items-center justify-between mb-2">
                            <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-wider">
                              {comp.category}
                            </Badge>
                            {comp.isNew && (
                              <Badge variant="new" className="text-[10px]">
                                New
                              </Badge>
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
                              Explore <ArrowRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>

                  {/* Bookmark favorite button */}
                  <button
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
                    className="absolute top-3 right-3 z-20 p-1.5 rounded-lg bg-white/90 dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors shadow-subtle-sm"
                    aria-label="Bookmark component"
                    title={fav ? "Remove from bookmarks" : "Bookmark component"}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${fav ? 'fill-accent text-accent' : ''}`} />
                  </button>
                </div>
              </motion.div>
            )
          })}
        </motion.div>

        <div className="text-center">
          <Link href="/components">
            <Button variant="outline" size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
              View All {components.length} Mobile Components
            </Button>
          </Link>
        </div>
      </div>
    </section>
  )
}
