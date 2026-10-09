'use client'

import React from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Github, Users, Star, GitFork, ArrowRight, MessageSquare, Sparkles } from 'lucide-react'

import { Card, CardContent } from '../ui/Card'
import { SectionLabel } from '../ui/SectionLabel'
import { Button } from '../ui/Button'
import { fadeInUp, staggerContainer } from '../ui/motion-variants'

export function CommunityTeaser() {
  return (
    <section className="py-24 bg-zinc-50/50 dark:bg-zinc-950/60 border-b border-zinc-200/80 dark:border-zinc-800/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center mb-16">
          <SectionLabel className="mb-4 inline-block">Community Powered</SectionLabel>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-zinc-900 dark:text-white mb-4 tracking-tight">
            Built by developers, for developers.
          </h2>
          <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            Join thousands of mobile developers shaping the future of cross-platform UI. Share components, contribute code, and get direct help.
          </p>
        </div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          variants={staggerContainer}
        >
          {/* Card 1: Community Showcase */}
          <motion.div variants={fadeInUp}>
            <Card className="h-full border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/70 p-8 flex flex-col justify-between shadow-subtle-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
              <div>
                <div className="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center mb-6">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="text-2xl font-bold text-zinc-900 dark:text-white mb-3">
                  Community Showcase
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-6">
                  Explore production apps and creative templates built using MOBOUI components. Showcase your work to over 2,500 active monthly mobile developers.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800/80">
                <Link href="/community">
                  <Button size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Explore Showcase
                  </Button>
                </Link>
                <a 
                  href="https://github.com/abhinav28birajdar/MoboUI" 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" size="md">
                    Submit Project
                  </Button>
                </a>
              </div>
            </Card>
          </motion.div>

          {/* Card 2: Open Source Metrics */}
          <motion.div variants={fadeInUp}>
            <Card className="h-full border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/70 p-8 flex flex-col justify-between shadow-subtle-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
              <div>
                <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 flex items-center justify-center mb-6">
                  <Github className="w-5 h-5" />
                </div>
                <h3 className="text-2xl font-bold text-zinc-900 dark:text-white mb-3">
                  100% Open Source
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-6">
                  Transparent codebase hosted entirely on GitHub. Inspect the architecture, fork components, and help build the mobile web's best design system.
                </p>
              </div>

              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    <span className="text-sm font-bold text-zinc-900 dark:text-white">1.2k Stars</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <GitFork className="w-4 h-4 text-zinc-400" />
                    <span className="text-sm font-bold text-zinc-900 dark:text-white">142 Forks</span>
                  </div>
                </div>
                <a 
                  href="https://github.com/abhinav28birajdar/MoboUI" 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  <Button variant="secondary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                    Star on GitHub
                  </Button>
                </a>
              </div>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
