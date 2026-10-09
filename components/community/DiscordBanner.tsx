import React from 'react'
import { MessageSquare, ArrowRight, Users, Check } from 'lucide-react'
import { Button } from '../ui/Button'

export function DiscordBanner() {
  return (
    <section className="py-16 bg-white dark:bg-zinc-950">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="bg-zinc-900 text-white border border-zinc-800 rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8 shadow-subtle-xl relative overflow-hidden">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold mb-4">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Real-time Community</span>
            </div>
            
            <h3 className="text-2xl sm:text-3xl font-black text-white mb-3 tracking-tight">
              Chat directly with the core team.
            </h3>
            
            <p className="text-zinc-400 text-sm leading-relaxed mb-6">
              3,200+ mobile developers sharing Flutter tips, React Native snippets, debugging assistance, and feature requests.
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-300">
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-400" /> Active showcase channel
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-400" /> Fast debugging help
              </span>
            </div>
          </div>
          
          <a 
            href="https://discord.gg" 
            target="_blank" 
            rel="noreferrer" 
            className="w-full md:w-auto shrink-0"
          >
            <Button size="lg" className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-500 text-white border-none font-semibold shadow-subtle-md" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Join Discord Server
            </Button>
          </a>
        </div>
      </div>
    </section>
  )
}
