'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Github, Users, PlusCircle, Sparkles } from 'lucide-react'
import { Button } from '../ui/Button'
import { SectionLabel } from '../ui/SectionLabel'
import { fadeInUp } from '../ui/motion-variants'

export function CommunityHero() {
  return (
    <section className="relative py-20 sm:py-24 overflow-hidden border-b border-zinc-200/80 dark:border-zinc-800/80 text-center bg-white dark:bg-zinc-950">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
        >
          <SectionLabel className="mb-4 inline-block">MoboUI Ecosystem</SectionLabel>
          <h1 className="text-4xl sm:text-6xl font-black text-zinc-900 dark:text-white mb-6 tracking-tight leading-[1.1]">
            Built by developers,<br className="hidden sm:inline" /> designed for the community.
          </h1>
          <p className="text-base sm:text-xl text-zinc-600 dark:text-zinc-400 mb-8 max-w-2xl mx-auto leading-relaxed">
            Discover mobile applications built with MOBOUI, contribute new component templates, and connect with cross-platform developers worldwide.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a 
              href="https://github.com/abhinav28birajdar/MoboUI" 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-full sm:w-auto"
            >
              <Button size="lg" className="w-full sm:w-auto" leftIcon={<PlusCircle className="w-4 h-4" />}>
                Submit Your Project
              </Button>
            </a>
            <a 
              href="https://github.com/abhinav28birajdar/MoboUI" 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-full sm:w-auto"
            >
              <Button variant="outline" size="lg" className="w-full sm:w-auto" leftIcon={<Github className="w-4 h-4" />}>
                View on GitHub
              </Button>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
