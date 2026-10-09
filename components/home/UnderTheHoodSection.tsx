'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { SectionLabel } from '@/components/ui/SectionLabel'

interface TechItem {
  name: string
  desc: string
  category: string
  icon: React.ReactNode
  badgeColor?: string
}

const technologies: TechItem[] = [
  {
    name: 'Next.js 15',
    desc: 'App Router & SSG',
    category: 'Framework',
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 128 128" fill="none">
        <circle cx="64" cy="64" r="64" fill="currentColor" className="text-zinc-900 dark:text-white" />
        <path d="M106.3 111.9L49.2 38H38v51.5h8.6V49.1l51.5 66.8c2.8-1.3 5.5-2.6 8.2-4z" fill="white" className="dark:fill-zinc-950" />
        <rect x="81.4" y="38" width="8.6" height="51.5" fill="white" className="dark:fill-zinc-950" />
      </svg>
    ),
  },
  {
    name: 'React 19',
    desc: 'Concurrent UI Primitives',
    category: 'Core Runtime',
    icon: (
      <svg className="w-6 h-6" viewBox="-11.5 -10.23174 23 20.46348" fill="none">
        <circle cx="0" cy="0" r="2.05" fill="#00d8ff" />
        <g stroke="#00d8ff" strokeWidth="1">
          <ellipse rx="11" ry="4.2" />
          <ellipse rx="11" ry="4.2" transform="rotate(60)" />
          <ellipse rx="11" ry="4.2" transform="rotate(120)" />
        </g>
      </svg>
    ),
  },
  {
    name: 'TypeScript',
    desc: 'Strict End-to-End Typing',
    category: 'Language',
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="4" fill="#3178C6" />
        <path d="M11.5 8H6.5v2h1.6v8h2v-8h1.4V8zm7 4.5c-.3-.4-.8-.7-1.4-.9l-.9-.3c-.4-.1-.6-.3-.6-.5 0-.3.2-.5.6-.5.4 0 .7.2.9.5l1.3-.9c-.5-.7-1.2-1.1-2.2-1.1-1.3 0-2.3.8-2.3 2 0 .8.5 1.5 1.3 1.8l.9.3c.5.2.7.4.7.7 0 .4-.3.6-.8.6-.6 0-1-.3-1.3-.7l-1.3.9c.5.8 1.4 1.3 2.6 1.3 1.5 0 2.5-.8 2.5-2.1 0-.9-.5-1.5-1.3-1.8z" fill="white" />
      </svg>
    ),
  },
  {
    name: 'Tailwind CSS',
    desc: 'Utility Design System',
    category: 'Styling',
    icon: (
      <svg className="w-6 h-6 text-[#38bdf8]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.335 6.182 14.975 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624 1.177 1.194 2.538 2.576 5.512 2.576 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.335 13.382 8.975 12 6.001 12z" />
      </svg>
    ),
  },
  {
    name: 'Framer Motion',
    desc: 'Physics-Based Animations',
    category: 'Motion Engine',
    icon: (
      <svg className="w-6 h-6 text-[#0055ff]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M4 0h16v8h-8zM4 8h8l8 8H4zM4 16h8v8z" />
      </svg>
    ),
  },
  {
    name: 'Radix UI',
    desc: 'Accessible Headless Primitives',
    category: 'Accessibility',
    icon: (
      <svg className="w-6 h-6 text-zinc-900 dark:text-white" viewBox="0 0 25 25" fill="none">
        <path fillRule="evenodd" clipRule="evenodd" d="M9.5 4H4v5.5h5.5V4zM15 9.5c2.761 0 5-2.239 5-5s-2.239-5-5-5-5 2.239-5 5 2.239 5 5 5zm-5.5 5.5H4V25h5.5v-10zm5.5 0c2.761 0 5-2.239 5-5h-5v5z" fill="currentColor" />
      </svg>
    ),
  },
  {
    name: 'Zustand',
    desc: 'Persistent Client State',
    category: 'State Management',
    icon: (
      <svg className="w-6 h-6 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a5 5 0 0 1 5 5v3a5 5 0 0 1-10 0V7a5 5 0 0 1 5-5z" />
        <path d="M4.5 10a2.5 2.5 0 0 1 5 0" />
        <path d="M14.5 10a2.5 2.5 0 0 1 5 0" />
        <circle cx="10" cy="8" r="1" fill="currentColor" />
        <circle cx="14" cy="8" r="1" fill="currentColor" />
        <path d="M10 13c1 1 3 1 4 0" />
        <rect x="3" y="14" width="18" height="8" rx="4" />
      </svg>
    ),
  },
  {
    name: 'Monaco Editor',
    desc: 'In-Browser IDE Engine',
    category: 'Code Playground',
    icon: (
      <svg className="w-6 h-6 text-[#007acc]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M23.15 2.587L18.21.21a1.494 1.494 0 0 0-1.705.29l-9.46 8.63-4.12-3.128a.999.999 0 0 0-1.276.057L.327 7.261A1 1 0 0 0 .32 8.68l3.905 3.32-3.905 3.32a1 1 0 0 0 .007 1.42l1.322 1.2a1 1 0 0 0 1.276.058l4.12-3.128 9.46 8.63a1.49 1.49 0 0 0 1.704.29l4.942-2.377A1.5 1.5 0 0 0 24 20.06V3.939a1.5 1.5 0 0 0-.85-1.352zm-5.146 14.861L10.826 12l7.178-5.448v10.896z" />
      </svg>
    ),
  },
]

export function UnderTheHoodSection() {
  return (
    <section className="py-20 border-t border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-950/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <SectionLabel className="mb-3">Under the Hood</SectionLabel>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-white mb-3">
            Core technologies powering MOBOUI
          </h2>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
            Engineered with modern, battle-tested open-source primitives for blazing speed, type safety, and seamless DX.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {technologies.map((tech, idx) => (
            <motion.div
              key={tech.name}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              whileHover={{ y: -3 }}
              className="p-5 rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/70 shadow-subtle-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-all group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800/80 flex items-center justify-center p-2 group-hover:scale-105 transition-transform">
                  {tech.icon}
                </div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-600 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800/80 px-2 py-0.5 rounded-full border border-zinc-200 dark:border-zinc-700">
                  {tech.category}
                </span>
              </div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-1 tracking-tight">
                {tech.name}
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 font-medium leading-relaxed">
                {tech.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
