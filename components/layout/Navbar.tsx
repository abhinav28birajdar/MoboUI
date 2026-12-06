'use client';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Menu, Search, X } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useAppStore } from '@/store/useAppStore';
import { useState } from 'react';
export const navigation = [
  ['Components', '/components'],
  ['Screens', '/screens'],
  ['Templates', '/templates'],
  ['Playground', '/playground'],
  ['Themes', '/themes'],
  ['Community', '/community'],
  ['Blog', '/blog'],
] as const;
export function Navbar() {
  const pathname = usePathname(),
    setSearchOpen = useAppStore((s) => s.setSearchOpen);
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-40 h-16 border-b border-border bg-white/95 backdrop-blur-xl dark:bg-zinc-950/95">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          aria-label="MoboUI home"
          className="flex shrink-0 items-center gap-2 text-lg font-bold tracking-tight"
        >
          <Image src="/ICONAPP.png" width={30} height={30} alt="" className="rounded-lg" />
          MOBOUI
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-1 xl:flex">
          {navigation.map(([name, href]) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname.startsWith(href) ? 'page' : undefined}
              className={`rounded-lg px-3 py-2 text-sm ${pathname.startsWith(href) ? 'bg-fuchsia-600/10 text-fuchsia-600' : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900'}`}
            >
              {name}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => setSearchOpen(true)}
            aria-label="Search MoboUI"
            className="flex h-9 items-center gap-2 rounded-lg border border-border px-2 sm:px-3"
          >
            <Search size={16} />
            <kbd className="hidden text-xs text-zinc-500 md:inline">Ctrl K</kbd>
          </button>
          <Link href="/dashboard" aria-label="Dashboard" className="rounded-lg p-2">
            <LayoutDashboard size={18} />
          </Link>
          <ThemeToggle />
          <Link
            href="/playground"
            className="hidden rounded-lg bg-fuchsia-600 px-4 py-2 text-sm font-semibold text-white hover:bg-fuchsia-700 sm:block"
          >
            Open Playground
          </Link>
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger asChild>
              <button aria-label="Open navigation menu" className="rounded-lg p-2 xl:hidden">
                <Menu size={20} />
              </button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
              <Dialog.Content className="fixed inset-y-0 right-0 z-50 w-[min(90vw,360px)] border-l border-border bg-white p-6 dark:bg-zinc-950">
                <Dialog.Title className="mb-8 text-xl font-bold">Explore MoboUI</Dialog.Title>
                <Dialog.Description className="sr-only">
                  Browse components and your local workspace.
                </Dialog.Description>
                <Dialog.Close
                  className="absolute right-5 top-5 rounded-lg p-2"
                  aria-label="Close navigation"
                >
                  <X size={20} />
                </Dialog.Close>
                <nav className="grid gap-2">
                  {[
                    ...navigation,
                    ['Icons', '/icons'],
                    ['Dashboard', '/dashboard'],
                    ['About', '/about'],
                  ].map(([name, href]) => (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setOpen(false)}
                      className="rounded-xl px-3 py-3 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                    >
                      {name}
                    </Link>
                  ))}
                </nav>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
