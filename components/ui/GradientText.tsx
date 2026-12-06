import React from 'react'
import { cn } from '@/lib/utils'

export function GradientText({ children, className, as: Component = 'span' }: { children: React.ReactNode, className?: string, as?: React.ElementType }) {
  // STRICT GRADIENT RESTRICTION: Solid accent color text, no gradients anywhere
  return (
    <Component className={cn('text-accent font-bold', className)}>
      {children}
    </Component>
  )
}
