'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { 
  ArrowRight, 
  Terminal, 
  Sparkles, 
  Check, 
  Sliders, 
  Bell, 
  Heart, 
  Send, 
  Layers,
  ChevronRight,
  ShieldCheck,
  Star
} from 'lucide-react'

import { Button } from '../ui/Button'
import { FrameworkBadge } from '../ui/FrameworkBadge'
import { EmulatorFrame } from '../ui/EmulatorFrame'
import { Badge } from '../ui/Badge'
import { wordReveal } from '../ui/motion-variants'

export function HeroSection() {
  // Interactive mini-demo states inside the hero phone
  const [activeTab, setActiveTab] = useState<'buttons' | 'controls' | 'cards'>('buttons')
  const [toggleActive, setToggleActive] = useState(true)
  const [sliderVal, setSliderVal] = useState(75)
  const [isLiked, setIsLiked] = useState(false)
  const [deviceTheme, setDeviceTheme] = useState<'dark' | 'light'>('dark')

  const headlineWords = ["Build", "Mobile", "Apps", "That", "Feel", "Premium."]

  return (
    <section className="relative min-h-[92vh] flex flex-col items-center justify-center pt-24 pb-20 overflow-hidden border-b border-zinc-200/80 dark:border-zinc-800/80">
      {/* Subtle solid geometric SVG dot grid - strictly NO CSS gradients */}
      <svg 
        className="absolute inset-0 w-full h-full opacity-[0.04] dark:opacity-[0.07] pointer-events-none -z-10 text-zinc-900 dark:text-zinc-100" 
        width="100%" 
        height="100%"
        aria-hidden="true"
      >
        <defs>
          <pattern id="hero-dot-grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.2" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#hero-dot-grid)" />
      </svg>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 w-full flex flex-col lg:flex-row items-center gap-12 lg:gap-16 z-10">
        {/* Left Column: Hero Copy & CTA */}
        <div className="flex-1 text-center lg:text-left flex flex-col items-center lg:items-start max-w-2xl">
          {/* Eyebrow Badge */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-1 text-xs font-semibold text-zinc-800 dark:text-zinc-200 shadow-subtle-sm">
              <span className="flex h-2 w-2 rounded-full bg-accent animate-pulse" />
              <span>MOBOUI 2.0</span>
              <span className="text-zinc-400 dark:text-zinc-600">·</span>
              <span className="text-accent font-medium">Open Source Component Library</span>
            </div>
          </motion.div>

          {/* Heading - Animated Word by Word, Solid Color text ONLY */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-zinc-900 dark:text-white mb-6 leading-[1.08]">
            {headlineWords.map((word, i) => (
              <motion.span
                key={word}
                custom={i}
                initial="hidden"
                animate="visible"
                variants={wordReveal}
                className={`inline-block mr-3 sm:mr-4 ${word === "Premium." ? "text-accent" : ""}`}
              >
                {word}
              </motion.span>
            ))}
          </h1>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.25 }}
            className="text-base sm:text-lg lg:text-xl text-zinc-600 dark:text-zinc-400 mb-8 max-w-xl leading-relaxed"
          >
            50+ battle-tested, accessible components engineered for Flutter, React Native, and Expo. Copy, customize, and ship production-grade mobile experiences faster.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.35 }}
            className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto mb-10"
          >
            <Link href="/components" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Browse 50+ Components
              </Button>
            </Link>
            <Link href="/playground" className="w-full sm:w-auto">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto" leftIcon={<Terminal className="w-4 h-4" />}>
                Open Live Playground
              </Button>
            </Link>
          </motion.div>

          {/* Framework Badges & Trust Highlights */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-4 border-t border-zinc-200/80 dark:border-zinc-800/80 w-full"
          >
            <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Frameworks:</span>
            <div className="flex items-center gap-3">
              <FrameworkBadge framework="flutter" />
              <FrameworkBadge framework="react-native" />
              <FrameworkBadge framework="expo" />
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 ml-auto">
              <img
                src="/ICONAPP.png"
                alt="MOBOUI"
                width={18}
                height={18}
                className="w-4.5 h-4.5 rounded object-contain"
              />
              <span>MOBOUI Core</span>
            </div>
          </motion.div>
        </div>

        {/* Right Column: Interactive Phone Showcase */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="flex-1 w-full flex justify-center lg:justify-end relative"
        >
          {/* Subtle background ambient card indicator */}
          <div className="relative">
            {/* Theme & mode toggle on top of phone preview */}
            <div className="absolute -top-11 right-0 flex items-center gap-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-1 shadow-subtle-sm z-30 text-xs">
              <button
                onClick={() => setDeviceTheme('dark')}
                className={`px-2.5 py-1 rounded-lg transition-colors font-medium ${deviceTheme === 'dark' ? 'bg-zinc-900 dark:bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-900'}`}
              >
                Dark
              </button>
              <button
                onClick={() => setDeviceTheme('light')}
                className={`px-2.5 py-1 rounded-lg transition-colors font-medium ${deviceTheme === 'light' ? 'bg-zinc-200 text-zinc-900' : 'text-zinc-500 hover:text-zinc-900'}`}
              >
                Light
              </button>
            </div>

            <EmulatorFrame device="iphone" theme={deviceTheme}>
              {/* Phone Status Header */}
              <div className="pt-8 px-6 pb-2 flex items-center justify-between text-xs font-semibold opacity-70">
                <span>9:41</span>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2 bg-current rounded-sm" />
                  <div className="w-3.5 h-2 border border-current rounded-sm p-0.5">
                    <div className="w-full h-full bg-current rounded-xs" />
                  </div>
                </div>
              </div>

              {/* Phone App Content */}
              <div className="px-5 pt-3 pb-8 flex-1 flex flex-col justify-between overflow-y-auto">
                <div>
                  {/* Top Notification Toast inside mock */}
                  <motion.div 
                    initial={{ y: -8, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className={`mb-4 p-2.5 rounded-xl border flex items-center justify-between shadow-subtle-sm ${
                      deviceTheme === 'dark' ? 'bg-zinc-900/90 border-zinc-800 text-zinc-200' : 'bg-white border-zinc-200 text-zinc-800'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs">
                      <div className="w-6 h-6 rounded-lg bg-accent text-white flex items-center justify-center shrink-0">
                        <Sparkles className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <p className="font-semibold text-[11px] leading-tight">MOBOUI Mobile Kit</p>
                        <p className="text-[10px] text-zinc-400">Interactive live widgets</p>
                      </div>
                    </div>
                    <Badge variant="new" className="text-[9px] py-0">v2.0</Badge>
                  </motion.div>

                  {/* Interactive Segmented Control */}
                  <div className={`p-1 rounded-xl flex gap-1 mb-4 border ${
                    deviceTheme === 'dark' ? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-200/70 border-zinc-300/50'
                  }`}>
                    {(['buttons', 'controls', 'cards'] as const).map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`flex-1 py-1 text-[11px] font-semibold rounded-lg capitalize transition-all ${
                          activeTab === tab
                            ? (deviceTheme === 'dark' ? 'bg-zinc-800 text-white shadow-sm' : 'bg-white text-zinc-900 shadow-sm')
                            : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  {/* Dynamic Tab Content */}
                  {activeTab === 'buttons' && (
                    <div className="space-y-3">
                      {/* Primary Button */}
                      <button className="w-full py-2.5 px-4 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-subtle-sm transition-transform active:scale-95">
                        <Send className="w-3.5 h-3.5" />
                        <span>Primary Action Button</span>
                      </button>

                      {/* Secondary & Outline Buttons */}
                      <div className="flex gap-2">
                        <button className={`flex-1 py-2 px-3 rounded-xl border text-xs font-medium transition-colors ${
                          deviceTheme === 'dark' ? 'bg-zinc-900 border-zinc-800 text-zinc-200 hover:bg-zinc-800' : 'bg-white border-zinc-300 text-zinc-800 hover:bg-zinc-100'
                        }`}>
                          Secondary
                        </button>
                        <button 
                          onClick={() => setIsLiked(!isLiked)}
                          className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                            isLiked ? 'border-red-500/40 text-red-500 bg-red-500/10' : (deviceTheme === 'dark' ? 'border-zinc-800 text-zinc-400 bg-zinc-900' : 'border-zinc-300 text-zinc-600 bg-white')
                          }`}
                        >
                          <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-red-500' : ''}`} />
                          <span>{isLiked ? '43' : '42'}</span>
                        </button>
                      </div>

                      {/* Pill Badge Tag Row */}
                      <div className="flex items-center gap-1.5 pt-1">
                        <Badge variant="flutter">Flutter M3</Badge>
                        <Badge variant="expo">Expo Go</Badge>
                        <Badge variant="popular">Fast</Badge>
                      </div>
                    </div>
                  )}

                  {activeTab === 'controls' && (
                    <div className={`p-3.5 rounded-xl border space-y-4 ${
                      deviceTheme === 'dark' ? 'bg-zinc-900/60 border-zinc-800' : 'bg-white border-zinc-200'
                    }`}>
                      {/* Toggle Switch */}
                      <div className="flex items-center justify-between">
                        <div className="text-xs">
                          <p className="font-semibold text-[12px]">Haptic Feedback</p>
                          <p className="text-[10px] text-zinc-400">Micro-vibrations</p>
                        </div>
                        <button
                          onClick={() => setToggleActive(!toggleActive)}
                          className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 flex items-center ${
                            toggleActive ? 'bg-accent' : 'bg-zinc-400 dark:bg-zinc-700'
                          }`}
                        >
                          <div className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                            toggleActive ? 'translate-x-5' : 'translate-x-0'
                          }`} />
                        </button>
                      </div>

                      {/* Slider Input */}
                      <div>
                        <div className="flex justify-between text-[11px] mb-1.5 font-medium">
                          <span>Volume Slider</span>
                          <span className="text-accent">{sliderVal}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={sliderVal}
                          onChange={(e) => setSliderVal(Number(e.target.value))}
                          className="w-full accent-purple-600 cursor-pointer h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg"
                        />
                      </div>
                    </div>
                  )}

                  {activeTab === 'cards' && (
                    <div className={`p-4 rounded-xl border shadow-subtle-sm ${
                      deviceTheme === 'dark' ? 'bg-zinc-900/80 border-zinc-800' : 'bg-white border-zinc-200'
                    }`}>
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-9 h-9 rounded-xl bg-accent/20 border border-accent/30 text-accent flex items-center justify-center font-bold text-xs">
                          AB
                        </div>
                        <div>
                          <h4 className="text-xs font-bold leading-tight">Mobile Component</h4>
                          <p className="text-[10px] text-zinc-400">Card.Interactive</p>
                        </div>
                      </div>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed mb-3">
                        Fluid gestural layouts with full accessibility and spring physics out-of-the-box.
                      </p>
                      <div className="flex justify-between items-center pt-2 border-t border-zinc-200 dark:border-zinc-800 text-[10px]">
                        <span className="text-accent font-semibold">100% Typed</span>
                        <span className="text-zinc-400">Zero Dependencies</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom App Navigation inside mock phone */}
                <div className={`pt-2 border-t flex justify-around items-center text-xs ${
                  deviceTheme === 'dark' ? 'border-zinc-800/80 text-zinc-400' : 'border-zinc-200 text-zinc-600'
                }`}>
                  <div className="flex flex-col items-center gap-0.5 text-accent font-semibold">
                    <Layers className="w-4 h-4" />
                    <span className="text-[9px]">Explore</span>
                  </div>
                  <div className="flex flex-col items-center gap-0.5 opacity-60">
                    <Sliders className="w-4 h-4" />
                    <span className="text-[9px]">Controls</span>
                  </div>
                  <div className="flex flex-col items-center gap-0.5 opacity-60">
                    <Bell className="w-4 h-4" />
                    <span className="text-[9px]">Alerts</span>
                  </div>
                </div>
              </div>
            </EmulatorFrame>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
