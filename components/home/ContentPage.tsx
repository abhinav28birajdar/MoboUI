import Link from 'next/link'
import type { ReactNode } from 'react'

export function ContentPage({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro: string; children: ReactNode }) {
  return <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-24">
    <p className="mb-4 text-sm font-medium uppercase tracking-widest text-zinc-500">{eyebrow}</p>
    <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">{title}</h1>
    <p className="mt-6 max-w-2xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">{intro}</p>
    <div className="mt-12 space-y-10 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-semibold [&_p]:leading-7 [&_p]:text-zinc-600 dark:[&_p]:text-zinc-400 [&_a]:underline [&_a]:underline-offset-4">{children}</div>
    <nav aria-label="More about MOBOUI" className="mt-16 flex flex-wrap gap-5 border-t pt-8 text-sm text-zinc-500">
      <Link href="/about">About</Link><Link href="/changelog">Changelog</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link>
    </nav>
  </div>
}
