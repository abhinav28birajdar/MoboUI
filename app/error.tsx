'use client'

import React, { useEffect } from 'react'
import { AlertCircle, RotateCcw, Home } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4 sm:px-6">
      <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-6 text-red-500 shadow-subtle-sm">
        <AlertCircle className="w-7 h-7" />
      </div>
      <h1 className="text-3xl sm:text-4xl font-black text-zinc-900 dark:text-white mb-3 tracking-tight">
        Something went wrong
      </h1>
      <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mb-8 max-w-md leading-relaxed">
        An unexpected error occurred while loading this view. You can reload the page or return to the home screen.
      </p>
      <div className="flex items-center gap-3">
        <Button onClick={() => reset()} leftIcon={<RotateCcw className="w-4 h-4" />}>
          Try Again
        </Button>
        <Link href="/">
          <Button variant="outline" leftIcon={<Home className="w-4 h-4" />}>
            Back to Home
          </Button>
        </Link>
      </div>
    </div>
  )
}
