'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Search, 
  Bookmark, 
  Menu, 
  X, 
  Github, 
  Sparkles, 
  Terminal, 
  Layers, 
  Users, 
  BookOpen, 
  Info 
} from 'lucide-react'

import { cn } from '@/lib/utils'
import { ThemeToggle } from '../ui/ThemeToggle'
import { useAppStore } from '@/store/useAppStore'
import { Button } from '../ui/Button'

export function Navbar() {
  const pathname = usePathname()
  const { setSearchOpen, favorites } = useAppStore()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const links = [
    { href: '/components', label: 'Components', icon: Layers },
    { href: '/playground', label: 'Playground', icon: Terminal },
    { href: '/community', label: 'Community', icon: Users },
    { href: '/blog', label: 'Blog', icon: BookOpen },
    { href: '/about', label: 'About', icon: Info },
  ]

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMobileMenuOpen(false)
  }, [pathname])

  return (
    <>
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-50 h-16 transition-all duration-200 border-b",
          scrolled 
            ? "bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md border-zinc-200 dark:border-zinc-800 shadow-subtle-sm" 
            : "bg-white/80 dark:bg-zinc-950/80 backdrop-blur-sm border-zinc-200/80 dark:border-zinc-800/80"
        )}
      >
        <div className="mx-auto max-w-7xl h-full px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2.5 group">
              <img
                src="/ICONAPP.png"
                alt="MOBOUI"
                width={32}
                height={32}
                className="w-8 h-8 rounded-lg object-contain shadow-subtle-sm group-hover:scale-105 transition-transform"
              />
              <div className="flex flex-col">
                <span className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">MOBOUI</span>
                <span className="text-[9px] font-semibold text-accent -mt-1 tracking-widest uppercase">Mobile UI</span>
              </div>
            </Link>
            
            <nav className="hidden md:flex items-center gap-1">
              {links.map((link) => {
                const isActive = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href)
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "relative px-3.5 py-1.5 text-sm font-medium rounded-lg transition-colors",
                      isActive 
                        ? "text-zinc-900 dark:text-white font-semibold" 
                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-900/60"
                    )}
                  >
                    {link.label}
                    {isActive && (
                      <motion.div
                        layoutId="activeNavIndicator"
                        className="absolute bottom-0 inset-x-2 h-0.5 bg-accent rounded-full"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                  </Link>
                )
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search command trigger */}
            <button
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 h-9 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100/70 dark:bg-zinc-900/60 px-3 text-sm text-zinc-500 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors w-32 sm:w-48 lg:w-60 shadow-subtle-sm"
              aria-label="Search components"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="flex-1 text-left text-xs truncate">Search components...</span>
              <kbd className="hidden sm:inline-flex h-5 items-center rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-1.5 text-[10px] font-mono font-medium text-zinc-500 dark:text-zinc-400">⌘K</kbd>
            </button>

            {/* Favorites link */}
            <Link href="/components?filter=favorites" aria-label="Favorites" className="hidden sm:block">
              <Button variant="ghost" size="icon" className="relative text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white">
                <Bookmark className="h-4 w-4" />
                {favorites.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-accent text-[9px] font-bold text-white">
                    {favorites.length}
                  </span>
                )}
              </Button>
            </Link>

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* GitHub Repo */}
            <a 
              href="https://github.com/abhinav28birajdar" 
              target="_blank" 
              rel="noreferrer" 
              aria-label="GitHub Repository"
              className="hidden sm:flex"
            >
              <Button variant="ghost" size="icon" className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white">
                <Github className="h-4 w-4" />
              </Button>
            </a>

            {/* Mobile Hamburger Button */}
            <button
              className="md:hidden p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white bg-white dark:bg-zinc-900"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-[60] md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed right-0 top-0 bottom-0 w-4/5 max-w-sm bg-white dark:bg-zinc-950 p-6 border-l border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-6 mb-6 border-b border-zinc-200 dark:border-zinc-800">
                  <div className="flex items-center gap-2">
                    <img
                      src="/ICONAPP.png"
                      alt="MOBOUI"
                      width={28}
                      height={28}
                      className="w-7 h-7 rounded-lg object-contain shadow-subtle-sm"
                    />
                    <span className="font-bold text-zinc-900 dark:text-white">MOBOUI</span>
                  </div>
                  <button 
                    onClick={() => setMobileMenuOpen(false)} 
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    aria-label="Close menu"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                
                <nav className="flex flex-col space-y-1">
                  {links.map((link) => {
                    const isActive = pathname.startsWith(link.href)
                    const Icon = link.icon
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2.5 rounded-xl text-base font-medium transition-colors",
                          isActive 
                            ? "bg-accent/10 text-accent font-semibold" 
                            : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                        )}
                      >
                        <Icon className="h-5 w-5 shrink-0" />
                        <span>{link.label}</span>
                      </Link>
                    )
                  })}
                  <Link
                    href="/components?filter=favorites"
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl text-base font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Bookmark className="h-5 w-5 shrink-0" />
                      <span>Favorites</span>
                    </div>
                    {favorites.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-accent text-white text-xs font-bold">
                        {favorites.length}
                      </span>
                    )}
                  </Link>
                </nav>
              </div>

              <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    setSearchOpen(true)
                  }}
                >
                  <Search className="h-4 w-4 mr-2" />
                  <span>Search components... (⌘K)</span>
                </Button>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-zinc-500">Theme</span>
                  <ThemeToggle />
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
