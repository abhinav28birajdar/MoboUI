'use client'

import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { toast } from 'sonner'
import { downloadBlob } from '@/lib/playground/storage'

export const fieldClass = 'w-full min-h-11 rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:ring-2 focus:ring-fuchsia-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100'
export const panelClass = 'rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50'
export const secondaryClass = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-fuchsia-600 dark:border-zinc-700 dark:hover:bg-zinc-800 disabled:opacity-40'
export const primaryClass = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-fuchsia-600 px-5 py-2 text-sm font-semibold text-white hover:bg-fuchsia-700 focus-visible:ring-2 focus-visible:ring-fuchsia-600'
export function PageHeading({ label, title, description, children }: { label: string; title: string; description: string; children?: React.ReactNode }) {
  return <header className="mb-10 flex flex-wrap items-end justify-between gap-5"><div><p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">{label}</p><h1 className="mb-3 text-3xl font-bold tracking-tight sm:text-5xl">{title}</h1><p className="max-w-2xl text-base leading-relaxed text-zinc-500 dark:text-zinc-400">{description}</p></div>{children}</header>
}
export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) { return <div className="rounded-2xl border border-dashed border-zinc-300 px-6 py-14 text-center dark:border-zinc-700"><h2 className="mb-3 text-lg font-semibold">{title}</h2><div className="text-sm leading-relaxed text-zinc-500">{children}</div></div> }
export async function copyText(text: string) { try { await navigator.clipboard.writeText(text); toast.success('Copied to clipboard') } catch { toast.error('Clipboard access is unavailable. Select and copy the code manually.') } }
export function downloadJson(value: unknown, filename: string) { downloadBlob(new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' }), filename) }
export function LocalDialog({ title, description, trigger, children, open, onOpenChange }: { title: string; description: string; trigger?: React.ReactNode; children: React.ReactNode; open?: boolean; onOpenChange?: (open: boolean) => void }) {
  return <Dialog.Root open={open} onOpenChange={onOpenChange}>{trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}<Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-[80] bg-black/65 backdrop-blur-sm" /><Dialog.Content className="fixed left-1/2 top-1/2 z-[81] max-h-[85dvh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-zinc-300 bg-white p-6 text-zinc-900 shadow-2xl dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"><Dialog.Title className="pr-8 text-xl font-bold">{title}</Dialog.Title><Dialog.Description className="mb-6 mt-2 text-sm leading-relaxed text-zinc-500">{description}</Dialog.Description>{children}<Dialog.Close className="absolute right-4 top-4 rounded-lg p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800" aria-label="Close dialog"><X size={20} /></Dialog.Close></Dialog.Content></Dialog.Portal></Dialog.Root>
}
