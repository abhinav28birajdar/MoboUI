'use client'

import React from 'react'
import { Github, GitCommit, Heart, Users } from 'lucide-react'
import { contributors } from '@/data/contributors'
import { Card, CardContent } from '../ui/Card'
import { Badge } from '../ui/Badge'

export function ContributorWall() {
  return (
    <section className="py-24 bg-zinc-50/50 dark:bg-zinc-950/60 border-b border-zinc-200/80 dark:border-zinc-800/80 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 mb-12 text-center">
        <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white">
          Core Contributors
        </h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 max-w-lg mx-auto">
          The developers and designers shaping MOBOUI into a premier mobile UI ecosystem.
        </p>
      </div>

      <div className="relative flex overflow-x-hidden group">
        <div className="animate-marquee flex whitespace-nowrap gap-4 group-hover:[animation-play-state:paused]">
          {[...contributors, ...contributors, ...contributors].map((c, i) => (
            <Card 
              key={i} 
              className="w-72 shrink-0 bg-white dark:bg-zinc-900/80 border border-zinc-200/90 dark:border-zinc-800/90 shadow-subtle-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
            >
              <CardContent className="p-5 flex items-center gap-3.5">
                {/* Solid avatar - no gradient */}
                <div className="w-11 h-11 rounded-xl bg-accent text-white flex items-center justify-center font-bold text-sm shadow-subtle-sm shrink-0">
                  {c.name.split(' ').map(n => n[0]).join('')}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-zinc-900 dark:text-white text-sm truncate">{c.name}</h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">{c.role}</p>
                </div>

                <div className="flex flex-col items-end gap-1 shrink-0">
                  {c.githubUrl && (
                    <a 
                      href={c.githubUrl} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors p-1"
                      title="GitHub Profile"
                    >
                      <Github className="w-4 h-4" />
                    </a>
                  )}
                  <span className="text-[10px] font-mono font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 px-2 py-0.5 rounded-full border border-zinc-200 dark:border-zinc-700">
                    {c.contributions} commits
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
