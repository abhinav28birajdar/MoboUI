'use client'

import React from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Github, Sparkles, CheckCircle2 } from 'lucide-react'

import { Button } from '../ui/Button'
import { fadeInUp } from '../ui/motion-variants'

export function CTASection() {
  return (
    <section className="py-28 bg-white dark:bg-zinc-950 relative overflow-hidden border-b border-zinc-200/80 dark:border-zinc-800/80">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center relative z-10">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          variants={fadeInUp}
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900 px-3 py-1 text-xs font-semibold text-zinc-800 dark:text-zinc-200 mb-6 shadow-subtle-sm">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span>Ready to ship faster?</span>
          </div>

          <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-zinc-900 dark:text-white mb-6 tracking-tight leading-[1.1]">
            Start building your next mobile app today.
          </h2>

          <p className="text-base sm:text-xl text-zinc-600 dark:text-zinc-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Completely free, open source, and production-tested. Stop writing repetitive UI boilerplate and start delivering delight to your users.
          </p>

          <div className="flex flex-col sm:flex-row gap-3.5 justify-center items-center mb-10">
            <Link href="/components" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Browse Component Catalog
              </Button>
            </Link>
            <a 
              href="https://github.com/abhinav28birajdar/MoboUI" 
              target="_blank" 
              rel="noreferrer"
              className="w-full sm:w-auto"
            >
              <Button variant="outline" size="lg" className="w-full sm:w-auto" leftIcon={<Github className="w-4 h-4" />}>
                Star on GitHub
              </Button>
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> No credit card required
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> 100% Free & MIT Licensed
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Active community support
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
