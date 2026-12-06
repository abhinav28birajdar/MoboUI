'use client';
import { useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowUp, X } from 'lucide-react';
import Link from 'next/link';
import { MotionConfig } from 'framer-motion';
export function GlobalExperience({ children }: { children: React.ReactNode }) {
  const [help, setHelp] = useState(false),
    [tour, setTour] = useState(false),
    [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    try {
      setTour(!localStorage.getItem('moboui-tour-v1'));
    } catch {}
    const key = (e: KeyboardEvent) => {
      if (
        e.key === '?' &&
        !/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement)?.tagName) &&
        !(e.target as HTMLElement)?.isContentEditable
      )
        setHelp(true);
    };
    const scroll = () => setScrolled(window.scrollY > 600);
    window.addEventListener('keydown', key);
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      window.removeEventListener('keydown', key);
      window.removeEventListener('scroll', scroll);
    };
  }, []);
  function dismiss() {
    setTour(false);
    try {
      localStorage.setItem('moboui-tour-v1', 'done');
    } catch {}
  }
  return (
    <MotionConfig reducedMotion="user">
      {children}
      {tour && (
        <aside
          aria-label="Welcome to MoboUI"
          className="fixed bottom-4 left-4 z-40 max-w-[min(360px,calc(100vw-2rem))] rounded-2xl border border-border bg-white p-5 shadow-xl dark:bg-zinc-900"
        >
          <button
            aria-label="Dismiss introduction"
            onClick={dismiss}
            className="absolute right-3 top-3 p-1"
          >
            <X size={16} />
          </button>
          <p className="font-semibold">Your mobile UI workbench</p>
          <p className="mt-2 pr-4 text-sm leading-6 text-zinc-500">
            Pick a component, explore its device preview, then edit real application code in the
            playground. Favorites and drafts stay in this browser.
          </p>
          <div className="mt-4 flex items-center gap-4 text-sm">
            <Link href="/components" onClick={dismiss} className="font-semibold text-fuchsia-600">
              Explore components
            </Link>
            <button onClick={dismiss}>Skip introduction</button>
          </div>
        </aside>
      )}
      {scrolled && (
        <button
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                ? 'instant'
                : 'smooth',
            })
          }
          aria-label="Back to top"
          className="fixed bottom-5 right-5 z-30 rounded-full border border-border bg-white p-3 shadow-sm dark:bg-zinc-900"
        >
          <ArrowUp size={18} />
        </button>
      )}
      <Dialog.Root open={help} onOpenChange={setHelp}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[min(420px,90vw)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-white p-6 dark:bg-zinc-900">
            <Dialog.Title className="text-lg font-semibold">Keyboard shortcuts</Dialog.Title>
            <Dialog.Description className="mt-2 text-sm text-zinc-500">
              Available throughout your workspace.
            </Dialog.Description>
            <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
              <dt>Search everything</dt>
              <dd>Ctrl / ⌘ + K</dd>
              <dt>Close an overlay</dt>
              <dd>Esc</dd>
              <dt>Show shortcuts</dt>
              <dd>?</dd>
            </dl>
            <Dialog.Close className="mt-6 rounded-lg border border-border px-4 py-2">
              Close
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </MotionConfig>
  );
}
