import React from 'react'
import Link from 'next/link'
import { Github, Twitter, Instagram, Globe, Sparkles, CheckCircle2 } from 'lucide-react'
import { FrameworkBadge } from '../ui/FrameworkBadge'

export function Footer() {
  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-950 pt-16 pb-12 transition-colors">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 mb-14">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5 mb-4 group">
              <img
                src="/ICONAPP.png"
                alt="MOBOUI"
                width={32}
                height={32}
                className="w-8 h-8 rounded-lg object-contain shadow-subtle-sm"
              />
              <span className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">MOBOUI</span>
            </Link>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-sm mb-6 leading-relaxed">
              Open source, production-ready mobile UI components for Flutter, React Native, and Expo. Built for modern cross-platform engineering.
            </p>
            <div className="flex items-center gap-4">
              <FrameworkBadge framework="flutter" />
              <FrameworkBadge framework="react-native" />
              <FrameworkBadge framework="expo" />
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-white mb-4">Product</h4>
            <ul className="space-y-3">
              <li><Link href="/components" className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-accent transition-colors">Components</Link></li>
              <li><Link href="/playground" className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-accent transition-colors">Playground</Link></li>
              <li><Link href="/community" className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-accent transition-colors">Community</Link></li>
              <li><Link href="/blog" className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-accent transition-colors">Blog</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-white mb-4">Resources</h4>
            <ul className="space-y-3">
              <li>
                <a 
                  href="https://github.com/abhinav28birajdar/MoboUI" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-accent transition-colors inline-flex items-center gap-2"
                >
                  <Github className="w-4 h-4 shrink-0" />
                  <span>GitHub</span>
                </a>
              </li>
              <li>
                <a 
                  href="https://twitter.com/abhi28birajdar" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-accent transition-colors inline-flex items-center gap-2"
                >
                  <Twitter className="w-4 h-4 shrink-0" />
                  <span>X (Twitter)</span>
                </a>
              </li>
              <li>
                <a 
                  href="https://instagram.com/abhinav28birajdar" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-accent transition-colors inline-flex items-center gap-2"
                >
                  <Instagram className="w-4 h-4 shrink-0" />
                  <span>Instagram</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Legal & About */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-white mb-4">Project</h4>
            <ul className="space-y-3">
              <li><Link href="/about" className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-accent transition-colors">About MOBOUI</Link></li>
              <li><Link href="/about" className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-accent transition-colors">License (MIT)</Link></li>
              <li><Link href="/about" className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-accent transition-colors">Architecture</Link></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-center pt-8 border-t border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400 gap-4">
          <div className="flex items-center gap-2">
            <span>MOBOUI by Abhinav Birajdar</span>
            <span>·</span>
            <span>Released under MIT License</span>
          </div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[11px] font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>All systems operational</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
