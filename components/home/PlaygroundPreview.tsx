'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Terminal, Sparkles, Check, Play, RefreshCw, Send, Sliders } from 'lucide-react'

import { Button } from '../ui/Button'
import { SectionLabel } from '../ui/SectionLabel'
import { EmulatorFrame } from '../ui/EmulatorFrame'
import { Badge } from '../ui/Badge'
import { fadeInUp } from '../ui/motion-variants'

export function PlaygroundPreview() {
  const [btnState, setBtnState] = useState<'idle' | 'pressed'>('idle')
  const [counter, setCounter] = useState(12)
  const [toggleState, setToggleState] = useState(true)

  return (
    <section className="py-24 bg-white dark:bg-zinc-950 border-b border-zinc-200/80 dark:border-zinc-800/80 relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div 
          className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          variants={fadeInUp}
        >
          {/* Left: Text & CTA */}
          <div>
            <SectionLabel className="mb-4 inline-block">Interactive Sandbox</SectionLabel>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-zinc-900 dark:text-white mb-6 tracking-tight">
              Test components live in your browser.
            </h2>
            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 mb-6 leading-relaxed">
              No need to wait for Xcode or Android Studio simulators. Test gestures, theme toggles, and state reactions instantly in our integrated playground powered by Expo Snack and DartPad.
            </p>
            
            <ul className="space-y-3 mb-8">
              <li className="flex items-center gap-3 text-sm text-zinc-700 dark:text-zinc-300">
                <div className="w-5 h-5 rounded-full bg-accent/10 text-accent flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <span>Live Hot Reload on code edits</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-zinc-700 dark:text-zinc-300">
                <div className="w-5 h-5 rounded-full bg-accent/10 text-accent flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <span>Monaco Code Editor with syntax highlighting & auto-complete</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-zinc-700 dark:text-zinc-300">
                <div className="w-5 h-5 rounded-full bg-accent/10 text-accent flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <span>Export directly to Expo Go or DartPad with one click</span>
              </li>
            </ul>

            <Link href="/playground">
              <Button size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Launch Full Playground
              </Button>
            </Link>
          </div>
          
          {/* Right: Interactive Phone Preview */}
          <div className="flex justify-center lg:justify-end">
            <div className="relative">
              <EmulatorFrame 
                device="iphone" 
                theme="dark"
                className="scale-95 sm:scale-100 hover:scale-[1.02] transition-transform duration-300"
              >
                {/* Simulated App Bar */}
                <div className="pt-8 px-6 pb-3 border-b border-zinc-800/80 flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-white">Live Preview Engine</h3>
                    <p className="text-[10px] text-zinc-400">Interactive sandbox</p>
                  </div>
                  <Badge variant="new" className="text-[9px] py-0">Online</Badge>
                </div>

                {/* Simulated Interactive Canvas */}
                <div className="p-5 flex-1 flex flex-col justify-between overflow-y-auto">
                  <div className="space-y-4">
                    {/* Interactive Counter Card */}
                    <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/80 shadow-subtle-sm">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold text-zinc-300">Interactive Counter</span>
                        <span className="text-xs font-bold text-accent px-2 py-0.5 rounded-full bg-accent/10">
                          {counter} clicks
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setCounter(c => c + 1)}
                          className="flex-1 py-2 px-3 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold shadow-subtle-sm transition-transform active:scale-95 flex items-center justify-center gap-1.5"
                        >
                          <Send className="w-3 h-3" />
                          <span>Increment</span>
                        </button>
                        <button
                          onClick={() => setCounter(0)}
                          className="py-2 px-3 rounded-xl border border-zinc-700 bg-zinc-800 text-zinc-300 text-xs font-medium hover:bg-zinc-700 transition-colors"
                          title="Reset"
                        >
                          <RefreshCw className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Interactive Switch Card */}
                    <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/80 shadow-subtle-sm flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-zinc-200">Fluid Animations</p>
                        <p className="text-[10px] text-zinc-400">Spring physics enabled</p>
                      </div>
                      <button
                        onClick={() => setToggleState(!toggleState)}
                        className={`w-10 h-5.5 rounded-full p-0.5 transition-colors ${toggleState ? 'bg-accent' : 'bg-zinc-700'}`}
                      >
                        <div className={`w-4.5 h-4.5 rounded-full bg-white transition-transform ${toggleState ? 'translate-x-4.5' : 'translate-x-0'}`} />
                      </button>
                    </div>

                    {/* Code Snippet Highlight */}
                    <div className="p-3 rounded-xl border border-zinc-800 bg-black/60 font-mono text-[10px] text-zinc-400">
                      <p className="text-zinc-400">{'// Interactive preview'}</p>
                      <p className="text-zinc-300">state = {'{'}</p>
                      <p className="pl-3 text-sky-300">counter: {counter},</p>
                      <p className="pl-3 text-zinc-300">active: {toggleState ? 'true' : 'false'}</p>
                      <p className="text-zinc-300">{'}'}</p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-zinc-800 text-center">
                    <span className="text-[10px] text-zinc-500 font-medium">
                      Simulated in WebAssembly · Zero Latency
                    </span>
                  </div>
                </div>
              </EmulatorFrame>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
