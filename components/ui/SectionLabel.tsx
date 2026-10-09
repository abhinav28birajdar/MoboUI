import React from 'react'
import { cn } from '@/lib/utils'

export function SectionLabel({ children, className }: { children: React.ReactNode, className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase text-accent bg-accent/10 border border-accent/20', className)}>
      <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
      {children}
    </span>
  )
}
