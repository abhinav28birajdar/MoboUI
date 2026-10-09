import React from 'react'
import Link from 'next/link'
import { ArrowLeft, Compass, Layers } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4 sm:px-6">
      <div className="w-14 h-14 rounded-2xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center mb-6 text-accent shadow-subtle-sm">
        <Compass className="w-7 h-7" />
      </div>
      <span className="text-xs font-mono font-bold uppercase tracking-widest text-accent mb-2">404 Error</span>
      <h1 className="text-3xl sm:text-5xl font-black text-zinc-900 dark:text-white mb-3 tracking-tight">
        Page Not Found
      </h1>
      <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mb-8 max-w-md leading-relaxed">
        The component, route, or documentation you are looking for does not exist or has been relocated.
      </p>
      <div className="flex items-center gap-3">
        <Link href="/">
          <Button leftIcon={<ArrowLeft className="w-4 h-4" />}>
            Back to Home
          </Button>
        </Link>
        <Link href="/components">
          <Button variant="outline" leftIcon={<Layers className="w-4 h-4" />}>
            Browse Components
          </Button>
        </Link>
      </div>
    </div>
  )
}
