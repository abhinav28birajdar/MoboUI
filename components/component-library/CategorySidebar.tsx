'use client'

import React from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Layers } from 'lucide-react'

import { categories } from '@/data/categories'
import { components } from '@/data/components'
import { cn } from '@/lib/utils'

export function CategorySidebar() {
  const searchParams = useSearchParams()
  const activeCategory = searchParams.get('category') || 'all'

  return (
    <aside className="w-full md:w-60 shrink-0 md:sticky md:top-24 self-start">
      <div className="mb-3 px-3">
        <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
          Categories
        </span>
      </div>

      <nav className="space-y-1">
        <Link
          href="/components"
          className={cn(
            "flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition-all duration-150",
            activeCategory === 'all'
              ? "bg-accent text-white font-semibold shadow-subtle-sm"
              : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-white"
          )}
        >
          <div className="flex items-center gap-2.5">
            <Layers className="w-4 h-4 shrink-0" />
            <span>All Components</span>
          </div>
          <span className={cn(
            "px-2 py-0.5 rounded-full text-xs font-mono font-medium",
            activeCategory === 'all'
              ? "bg-white/20 text-white"
              : "bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
          )}>
            {components.length}
          </span>
        </Link>

        {categories.map((cat) => {
          const isActive = activeCategory === cat.id
          return (
            <Link
              key={cat.id}
              href={`/components?category=${cat.id}`}
              className={cn(
                "flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition-all duration-150",
                isActive
                  ? "bg-accent text-white font-semibold shadow-subtle-sm"
                  : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-white"
              )}
            >
              <div className="flex items-center gap-2.5 truncate">
                <span className="text-sm shrink-0">{cat.icon}</span>
                <span className="truncate">{cat.name}</span>
              </div>
              <span className={cn(
                "px-2 py-0.5 rounded-full text-xs font-mono font-medium shrink-0 ml-2",
                isActive
                  ? "bg-white/20 text-white"
                  : "bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
              )}>
                {cat.count}
              </span>
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
