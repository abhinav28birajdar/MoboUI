import type { Metadata } from 'next'
import { ContentPage } from '@/components/home/ContentPage'
export const metadata: Metadata = { title: 'Changelog — MOBOUI', description: 'Changes to the MOBOUI library and local development experience.' }
export default function ChangelogPage() {
  const entries = [
    { version: '2.1 · Local-first library', date: 'November 22, 2026', changes: [['Added', 'Screen and starter-app browsing, theme exports, and a personal local dashboard.'], ['Added', 'Local community contributions, favorites, and saved project workflows.'], ['Improved', 'Device preview controls, component discovery, and keyboard navigation.'], ['Improved', 'Offline fallbacks and explicit labels for previews and local-only forms.']] },
    { version: '2.0 · Repository foundation', date: 'Earlier repository version', changes: [['Added', 'Next.js App Router shell, Flutter, React Native, and Expo code examples.'], ['Added', 'Dark and light themes, component search, blog, and persistent favorites.'], ['Fixed', 'Current work replaces unsupported claims and dead destinations with specific product behavior.']] },
  ]
  return <ContentPage eyebrow="Changelog" title="A library that keeps moving." intro="Product changes for this repository. Runtime availability depends on the external services or build hosts configured by your deployment.">{entries.map(entry => <section key={entry.version} className="relative border-l-2 pl-6"><p className="mb-2 text-sm">{entry.date}</p><h2>{entry.version}</h2><ul className="space-y-4">{entry.changes.map(([tag, text]) => <li key={text} className="flex items-start gap-3 text-zinc-600 dark:text-zinc-400"><span className="rounded-md border bg-[var(--color-bg-surface)] px-2 py-1 text-xs font-medium">{tag}</span><span>{text}</span></li>)}</ul></section>)}</ContentPage>
}
