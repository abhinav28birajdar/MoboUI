'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Layers, Smartphone, Code2, ShieldCheck } from 'lucide-react'
import { Card, CardContent } from '../ui/Card'
import { fadeInUp, staggerContainer } from '../ui/motion-variants'

export function StatsSection() {
  const stats = [
    { 
      value: '50+', 
      label: 'Production Components', 
      desc: 'Tested on iOS and Android',
      icon: Layers,
    },
    { 
      value: '3', 
      label: 'Native Frameworks', 
      desc: 'Flutter, React Native & Expo',
      icon: Smartphone,
    },
    { 
      value: '100%', 
      label: 'TypeScript & Dart', 
      desc: 'Strict type safety included',
      icon: Code2,
    },
    { 
      value: 'MIT', 
      label: 'Free & Open Source', 
      desc: 'Commercial & personal use',
      icon: ShieldCheck,
    },
  ]

  return (
    <section className="py-16 bg-zinc-50/60 dark:bg-zinc-950/60 border-b border-zinc-200/80 dark:border-zinc-800/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div 
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          variants={staggerContainer}
        >
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <motion.div key={stat.label} variants={fadeInUp}>
                <Card className="h-full border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 transition-all duration-200 hover:-translate-y-1 hover:border-zinc-300 dark:hover:border-zinc-700 shadow-subtle-sm">
                  <CardContent className="p-6 flex flex-col justify-between h-full">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-900 dark:text-zinc-100">
                        <Icon className="w-5 h-5 text-accent" />
                      </div>
                      <span className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                        {stat.value}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-zinc-900 dark:text-white mb-1">
                        {stat.label}
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {stat.desc}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
