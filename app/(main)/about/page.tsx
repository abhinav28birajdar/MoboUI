import React from 'react'
import Link from 'next/link'
import { Github, Twitter, Linkedin, CheckCircle2, Sparkles, Layers, ShieldCheck, Heart } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About — MOBOUI Mobile Component Library',
  description: 'The mission, architecture, and contributors behind MOBOUI.',
}

export default function AboutPage() {
  const milestones = [
    { date: 'Jan 2024', title: 'Project Founded', desc: 'Initial architecture established for cross-framework component parity.' },
    { date: 'Mar 2024', title: 'Core UI Primitives', desc: 'Released buttons, badges, cards, inputs, and accessible modals.' },
    { date: 'Jun 2024', title: 'Community Launch', desc: 'Opened GitHub discussions, Discord server, and documentation site.' },
    { date: 'Sep 2024', title: '50+ Component Milestone', desc: 'Comprehensive coverage across Flutter, React Native, and Expo.' },
    { date: 'Jan 2025', title: 'v2.0 Interactive Playground', desc: 'Integrated in-browser live code playground and containerized emulators.' },
  ]

  const stack = [
    { name: 'Next.js 15', desc: 'App Router & SSG' },
    { name: 'React 19', desc: 'Concurrent UI Primitives' },
    { name: 'TypeScript', desc: 'Strict End-to-End Typing' },
    { name: 'Tailwind CSS', desc: 'Utility Design System' },
    { name: 'Framer Motion', desc: 'Physics-Based Animations' },
    { name: 'Radix UI', desc: 'Accessible Headless Primitives' },
    { name: 'Zustand', desc: 'Persistent Client State' },
    { name: 'Monaco Editor', desc: 'In-Browser IDE Engine' },
  ]

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-zinc-950 pb-24">
      {/* Hero Section */}
      <section className="py-20 sm:py-24 border-b border-zinc-200/80 dark:border-zinc-800/80 text-center">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <SectionLabel className="mb-4 inline-block">About MOBOUI</SectionLabel>
          <h1 className="text-4xl sm:text-6xl font-black text-zinc-900 dark:text-white mb-6 tracking-tight leading-[1.1]">
            Cross-platform mobile UI, standardized.
          </h1>
          <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 mb-6 leading-relaxed">
            MOBOUI is an independent open-source initiative created to eliminate the friction of building native mobile applications. Whether your team chooses Flutter, React Native, or Expo, you have access to pixel-perfect, accessible, and production-tested building blocks.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-zinc-500 pt-4">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> 100% Free & Open Source
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> MIT Licensed
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Zero Proprietary Lock-In
            </span>
          </div>
        </div>
      </section>

      {/* Milestones / Journey */}
      <section className="py-20 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-950/60">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white">Our Journey</h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1">From initial experiment to 50+ components</p>
          </div>

          <div className="relative border-l border-zinc-200 dark:border-zinc-800 ml-4 sm:ml-32 space-y-10 pl-6 sm:pl-8">
            {milestones.map((item, idx) => (
              <div key={idx} className="relative group">
                {/* Milestone dot */}
                <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-4 h-4 rounded-full border-2 border-white dark:border-zinc-950 bg-accent shadow-subtle-sm" />
                
                {/* Date tag for desktop */}
                <div className="hidden sm:block absolute -left-36 top-1 text-xs font-mono font-bold text-accent">
                  {item.date}
                </div>

                <Card className="p-5 border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/70 shadow-subtle-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
                  <div className="flex items-center justify-between mb-1 sm:hidden">
                    <span className="text-xs font-mono font-bold text-accent">{item.date}</span>
                  </div>
                  <h3 className="font-bold text-base text-zinc-900 dark:text-white mb-1">{item.title}</h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{item.desc}</p>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Creator & Maintainer */}
      <section className="py-20 border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white">Creator & Maintainer</h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1">Directly built and curated</p>
          </div>

          <div className="flex justify-center">
            <Card className="w-full max-w-md p-8 text-center flex flex-col items-center border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/60 shadow-subtle-sm">
              <div className="w-20 h-20 rounded-2xl bg-accent text-white flex items-center justify-center font-bold text-2xl mb-4 shadow-subtle-sm">
                AB
              </div>
              <h3 className="font-bold text-lg text-zinc-900 dark:text-white mb-1">Abhinav Birajdar</h3>
              <p className="text-xs text-zinc-500 mb-4">Creator & Lead Architect</p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mb-6">
                Passionate about developer experience, motion design, and high-performance cross-platform mobile architectures.
              </p>
              <div className="flex items-center gap-3">
                <a 
                  href="https://github.com/abhinav28birajdar" 
                  target="_blank" 
                  rel="noreferrer"
                  className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  aria-label="GitHub"
                >
                  <Github className="w-4 h-4" />
                </a>
                <a 
                  href="https://twitter.com/abhi28birajdar" 
                  target="_blank" 
                  rel="noreferrer"
                  className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  aria-label="Twitter / X"
                >
                  <Twitter className="w-4 h-4" />
                </a>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white">Under the Hood</h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1">Core technologies powering MOBOUI</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {stack.map(tech => (
              <div 
                key={tech.name} 
                className="p-4 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/60 shadow-subtle-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
              >
                <h4 className="font-bold text-sm text-zinc-900 dark:text-white mb-0.5">{tech.name}</h4>
                <p className="text-[11px] text-zinc-500">{tech.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
