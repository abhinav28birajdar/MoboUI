'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { SearchX } from 'lucide-react'
import { blogPosts } from '@/data/blog-posts'
import { BlogPostCard } from './BlogPostCard'

export function BlogGrid() {
  const [filter, setFilter] = useState('All')
  
  const tags = ['All', 'Tutorial', 'Design', 'Architecture', 'React Native', 'Flutter']

  const filtered = filter === 'All' 
    ? blogPosts.slice(1) 
    : blogPosts.slice(1).filter(p => p.tags.includes(filter))

  return (
    <section className="py-12 bg-white dark:bg-zinc-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-2 mb-10 pb-4 border-b border-zinc-200/80 dark:border-zinc-800/80">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mr-2">
            Filter by topic:
          </span>
          {tags.map(tag => (
            <button
              key={tag}
              onClick={() => setFilter(tag)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-xl transition-all ${
                filter === tag 
                  ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-semibold shadow-subtle-sm' 
                  : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white border border-zinc-200 dark:border-zinc-800'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {filtered.length > 0 ? (
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            layout
          >
            <AnimatePresence mode="popLayout">
              {filtered.map(post => (
                <motion.div
                  key={post.slug}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                >
                  <BlogPostCard post={post} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="text-center py-20 bg-zinc-50 dark:bg-zinc-900/30 rounded-2xl border border-zinc-200 dark:border-zinc-800 border-dashed">
            <SearchX className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
            <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-1">No articles found</h3>
            <p className="text-xs text-zinc-500 max-w-xs mx-auto">
              There are currently no articles tagged with "{filter}". Select another topic above.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
