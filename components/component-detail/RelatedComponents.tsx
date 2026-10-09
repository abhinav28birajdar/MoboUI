import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { components } from '@/data/components'
import { Card, CardContent } from '../ui/Card'
import { FrameworkBadge } from '../ui/FrameworkBadge'
import { Badge } from '../ui/Badge'
import { ComponentVisualPreview } from '../ui/ComponentVisualPreview'

export function RelatedComponents({ slugs }: { slugs: string[] }) {
  if (!slugs || slugs.length === 0) {
    slugs = components.slice(0, 4).map(c => c.slug)
  }

  const related = components.filter(c => slugs.includes(c.slug)).slice(0, 4)

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {related.map(comp => (
        <Link key={comp.slug} href={`/components/${comp.slug}`} className="group">
          <Card className="h-full flex flex-col overflow-hidden border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/60 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-200 shadow-subtle-sm group-hover:shadow-subtle-md group-hover:-translate-y-0.5">
            <CardContent className="p-0 flex flex-col flex-1">
              <div className="h-28 bg-zinc-50 dark:bg-zinc-950/60 border-b border-zinc-100 dark:border-zinc-800/80 flex items-center justify-center overflow-hidden">
                <ComponentVisualPreview component={comp} />
              </div>
              <div className="p-4 flex flex-col flex-1">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-sm text-zinc-900 dark:text-white group-hover:text-accent transition-colors truncate">
                    {comp.name}
                  </span>
                  <Badge variant="outline" className="text-[9px] py-0">{comp.category}</Badge>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1 mb-3">
                  {comp.description}
                </p>
                <div className="mt-auto pt-2 border-t border-zinc-100 dark:border-zinc-800/60 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {comp.frameworks.map(fw => (
                      <FrameworkBadge key={fw} framework={fw} showLabel={false} />
                    ))}
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-accent opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  )
}
