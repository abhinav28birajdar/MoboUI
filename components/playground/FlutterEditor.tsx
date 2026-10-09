'use client'

import React from 'react'
import { ExternalLink } from 'lucide-react'
import { CodeBlock } from '../ui/CodeBlock'
import { Button } from '../ui/Button'

export function FlutterEditor({ code }: { code: string }) {
  const handleOpenDartPad = () => {
    const url = `https://dartpad.dev/?code=${encodeURIComponent(code)}`
    window.open(url, '_blank')
  }

  return (
    <div className="w-full h-full flex flex-col bg-white dark:bg-zinc-950 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
      <div className="p-3.5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 flex justify-between items-center gap-3">
        <span className="text-xs text-zinc-600 dark:text-zinc-400">
          Flutter widgets require DartPad or local SDK to compile.
        </span>
        <Button onClick={handleOpenDartPad} size="sm" rightIcon={<ExternalLink className="w-3.5 h-3.5" />}>
          Open in DartPad
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto">
        <CodeBlock code={code} language="dart" className="border-none rounded-none h-full" />
      </div>
    </div>
  )
}
