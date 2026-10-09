import React from 'react'
import { Framework } from '@/types'
import { cn } from '@/lib/utils'

export function FrameworkBadge({ framework, className, showLabel = true }: { framework: Framework, className?: string, showLabel?: boolean }) {
  const config = {
    flutter: { color: 'bg-sky-500', label: 'Flutter' },
    'react-native': { color: 'bg-cyan-500', label: 'React Native' },
    expo: { color: 'bg-zinc-900 dark:bg-zinc-100', label: 'Expo' },
    web: { color: 'bg-amber-500', label: 'Web' }
  }

  const item = config[framework] || { color: 'bg-zinc-500', label: framework }

  return (
    <div className={cn("inline-flex items-center gap-1.5", className)}>
      <span className={cn("h-2 w-2 rounded-full shrink-0", item.color)} />
      {showLabel && <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">{item.label}</span>}
    </div>
  )
}
