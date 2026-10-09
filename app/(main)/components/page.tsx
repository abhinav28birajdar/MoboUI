import React, { Suspense } from 'react'
import { Metadata } from 'next'
import { CategorySidebar } from '@/components/component-library/CategorySidebar'
import { FilterBar } from '@/components/component-library/FilterBar'
import { ComponentGrid } from '@/components/component-library/ComponentGrid'

export const metadata: Metadata = {
  title: 'Component Library — MOBOUI',
  description: '50+ production-ready mobile components for Flutter, React Native, and Expo.',
}

export default function ComponentsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      {/* Catalog Title Header */}
      <div className="mb-8 pb-6 border-b border-zinc-200/80 dark:border-zinc-800/80">
        <h1 className="text-3xl sm:text-4xl font-black text-zinc-900 dark:text-white tracking-tight mb-2">
          Component Library
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-2xl">
          Browse, filter, and inspect accessible mobile UI components across Flutter, React Native, and Expo.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        <Suspense fallback={<div className="w-60 shrink-0" />}>
          <CategorySidebar />
        </Suspense>
        
        <div className="flex-1 min-w-0 w-full">
          <FilterBar />
          <Suspense fallback={<div className="h-[400px] flex items-center justify-center text-sm text-zinc-500">Loading catalog...</div>}>
            <ComponentGrid />
          </Suspense>
        </div>
      </div>
    </div>
  )
}
