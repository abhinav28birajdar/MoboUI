import React from 'react'
import { PropDefinition } from '@/types'
import { Badge } from '../ui/Badge'

export function PropsTable({ props }: { props: PropDefinition[] }) {
  if (!props || props.length === 0) return null

  return (
    <div className="overflow-x-auto rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-zinc-950 shadow-subtle-sm">
      <table className="w-full text-left text-sm">
        <thead className="bg-zinc-50 dark:bg-zinc-900/60 border-b border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400">
          <tr>
            <th className="px-6 py-3.5 font-semibold text-xs uppercase tracking-wider">Prop</th>
            <th className="px-6 py-3.5 font-semibold text-xs uppercase tracking-wider">Type</th>
            <th className="px-6 py-3.5 font-semibold text-xs uppercase tracking-wider">Default</th>
            <th className="px-6 py-3.5 font-semibold text-xs uppercase tracking-wider">Description</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80 text-zinc-700 dark:text-zinc-300">
          {props.map((prop, idx) => (
            <tr key={idx} className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40 transition-colors">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white">{prop.name}</span>
                  {prop.required && (
                    <span className="text-[9px] uppercase font-bold text-red-600 dark:text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded-sm">
                      Required
                    </span>
                  )}
                </div>
              </td>
              <td className="px-6 py-4 font-mono text-xs text-accent whitespace-nowrap font-medium">
                {prop.type}
              </td>
              <td className="px-6 py-4 font-mono text-xs text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                {prop.default || '—'}
              </td>
              <td className="px-6 py-4 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                {prop.description}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
