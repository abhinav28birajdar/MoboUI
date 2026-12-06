import type { Metadata } from 'next'
import Link from 'next/link'
import { BlogGrid } from '@/components/blog/BlogGrid'
export const metadata: Metadata = { title: 'Blog — MOBOUI', description: 'Practical notes on mobile interfaces, accessibility, state, theming, and preview workflows.', alternates: { types: { 'application/rss+xml': '/rss.xml' } } }
export default function BlogPage() {
  return <><header className="mx-auto max-w-7xl px-4 pb-6 pt-16 sm:px-6 sm:pt-24"><p className="mb-4 text-sm uppercase tracking-widest text-zinc-500">Product notes</p><h1 className="text-4xl font-bold tracking-tight sm:text-6xl">Build with intention.</h1><p className="mt-6 max-w-2xl text-lg leading-relaxed text-zinc-500">Practical ideas for the small decisions that shape a better mobile app.</p><Link href="/rss.xml" className="mt-5 inline-block text-sm underline underline-offset-4">Subscribe with RSS</Link></header><BlogGrid /></>
}
