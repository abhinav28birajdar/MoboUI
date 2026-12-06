'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { useTheme } from 'next-themes'
import { useLocalData } from '@/lib/local-data'
import { loader } from '@monaco-editor/react'

loader.config({ paths: { vs: '/monaco/vs' } })

const Monaco = dynamic(() => import('@monaco-editor/react'), { ssr: false })
const languages: Record<string, string> = {
  dart: 'dart', json: 'json', java: 'java', kt: 'kotlin', kts: 'kotlin', xml: 'xml', properties: 'ini', gradle: 'groovy',
}

export function CodeEditor({ path, value, onChange }: { path: string; value: string; onChange: (value: string) => void }) {
  const { resolvedTheme } = useTheme()
  const fontSize = useLocalData(state => state.settings.editorFontSize)
  const [loaded, setLoaded] = useState(false)
  const [fallback, setFallback] = useState(false)
  useEffect(() => {
    if (loaded) return
    const timer = setTimeout(() => setFallback(true), 12_000)
    return () => clearTimeout(timer)
  }, [loaded])
  return <div className="relative h-full min-h-0" data-testid="code-editor">
    {!fallback && <Monaco path={path}
      language={languages[path.split('.').pop() ?? ''] ?? 'typescript'}
      theme={resolvedTheme === 'dark' ? 'vs-dark' : 'light'} value={value}
      beforeMount={monaco => {
        // Runtime packages live in Snack/the worker, not Monaco's virtual TS host.
        // Keep syntax diagnostics; the actual compiler reports package/type errors.
        for (const defaults of [monaco.languages.typescript.typescriptDefaults, monaco.languages.typescript.javascriptDefaults]) {
          defaults.setDiagnosticsOptions({ noSemanticValidation: true, noSyntaxValidation: false })
          defaults.setCompilerOptions({ jsx: monaco.languages.typescript.JsxEmit.ReactJSX, allowJs: true, target: monaco.languages.typescript.ScriptTarget.ESNext })
        }
      }}
      onChange={next => onChange(next ?? '')} onMount={() => setLoaded(true)}
      loading={<span className="text-sm text-zinc-500">Loading code editor…</span>}
      options={{ minimap: { enabled: false }, fontSize, lineHeight: Math.round(fontSize * 1.6), tabSize: 2,
        padding: { top: 16 }, scrollBeyondLastLine: false, automaticLayout: true,
        wordWrap: 'on', ariaLabel: `Source code for ${path}`, fontFamily: 'var(--font-jetbrains-mono), monospace' }} />}
    {fallback && <div className="flex h-full flex-col">
      <p className="border-b border-zinc-200 px-3 py-2 text-xs text-zinc-500 dark:border-zinc-800">Monaco could not load. The plain-text editor remains available.</p>
      <textarea aria-label={`Source code for ${path}`} spellCheck={false} value={value} onChange={event => onChange(event.target.value)}
        className="min-h-0 w-full flex-1 resize-none bg-white p-4 font-mono text-sm leading-relaxed text-zinc-900 outline-none dark:bg-zinc-950 dark:text-zinc-200" />
    </div>}
  </div>
}
