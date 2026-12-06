'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import * as Dialog from '@radix-ui/react-dialog';
import {
  BatteryFull,
  Check,
  ChevronDown,
  Code2,
  Copy,
  Heart,
  Layers,
  Menu,
  Moon,
  Palette,
  Play,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wifi,
  X,
} from 'lucide-react';
import { SiExpo, SiFlutter, SiReact } from 'react-icons/si';
import { toast } from 'sonner';
import { components } from '@/data/components';
import { communityPosts } from '@/data/community-posts';
import { ComponentVisualPreview } from '@/components/ui/ComponentVisualPreview';
import type { ComponentDefinition } from '@/types';

type MobileView = 'home' | 'explore' | 'saved';
const featuredSlugs = [
  'primary-button',
  'profile-card',
  'switch',
  'bottom-tab-bar',
  'text-input',
  'accordion',
];
const featured = featuredSlugs
  .map((slug) => components.find((item) => item.slug === slug))
  .filter((item): item is ComponentDefinition => Boolean(item));
const section = 'mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-20';
const secondary =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-[var(--card)] px-5 py-3 text-sm font-semibold transition hover:bg-zinc-100 dark:hover:bg-zinc-800';

function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
function SectionTitle({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-9 max-w-2xl">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[.2em] text-zinc-500">{label}</p>
      <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
      <p className="mt-4 text-base leading-7 text-zinc-500">{description}</p>
    </div>
  );
}
function PhoneShell({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`relative w-[280px] shrink-0 overflow-hidden rounded-[44px] border-[8px] border-zinc-800 bg-zinc-50 text-zinc-900 shadow-2xl shadow-black/20 ${className}`}
    >
      <div className="flex h-11 items-center justify-between px-5 pt-1 text-[11px] font-semibold">
        <span>9:41</span>
        <div className="absolute left-1/2 top-2 h-5 w-20 -translate-x-1/2 rounded-full bg-zinc-900" />
        <span className="flex items-center gap-1">
          <Wifi size={12} />
          <BatteryFull size={15} />
        </span>
      </div>
      <div className="h-[440px] overflow-auto">{children}</div>
      <div className="grid h-6 place-items-center">
        <span className="h-1 w-24 rounded-full bg-zinc-900" />
      </div>
    </div>
  );
}

function SampleApp({ primary = '#18181b' }: { primary?: string }) {
  const [view, setView] = useState<MobileView>('home');
  const [saved, setSaved] = useState<string[]>(['Make space']);
  const [completed, setCompleted] = useState(false);
  const entries = ['Make space', 'Find your focus', 'Build a little habit'];
  function toggle(item: string) {
    setSaved((value) =>
      value.includes(item) ? value.filter((name) => name !== item) : [...value, item]
    );
  }
  return (
    <div className="flex min-h-full flex-col">
      <div className="flex-1 px-5 pb-5">
        <div className="mb-7 mt-3 flex items-center justify-between">
          <span className="text-sm font-bold tracking-tight">
            everyday<span style={{ color: primary }}>.</span>
          </span>
          <span className="grid h-8 w-8 place-items-center rounded-full bg-zinc-200 text-xs font-semibold">
            AJ
          </span>
        </div>
        <p className="text-[10px] font-semibold uppercase tracking-[.15em] text-zinc-500">
          A LITTLE ROOM TO GROW
        </p>
        <h3 className="mb-2 mt-2 text-[27px] font-bold leading-[1.15] tracking-tight">
          {view === 'saved'
            ? 'Keep what matters.'
            : view === 'explore'
              ? 'Find your next idea.'
              : 'Good things start small.'}
        </h3>
        <p className="mb-6 text-xs leading-5 text-zinc-500">
          {view === 'saved'
            ? `${saved.length} ideas saved in this preview.`
            : 'A calmer space for your everyday ideas.'}
        </p>
        {view === 'home' && (
          <div className="mb-5 rounded-2xl p-4 text-white" style={{ background: primary }}>
            <div className="mb-5 flex items-center justify-between">
              <Sparkles size={19} />
              <span className="text-[10px] opacity-70">TODAY’S FOCUS</span>
            </div>
            <p className="text-lg font-semibold">One thing at a time.</p>
            <p className="mt-1 text-xs leading-5 opacity-75">
              Five quiet minutes can change your day.
            </p>
            <button
              onClick={() => setCompleted((value) => !value)}
              className="mt-4 flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-white/15 text-xs font-semibold"
            >
              {completed && <Check size={13} />}{' '}
              {completed ? 'Session complete' : 'Complete a session'}
            </button>
          </div>
        )}
        <div className="mb-3 flex justify-between text-xs">
          <span className="font-semibold">
            {view === 'saved' ? 'Your collection' : 'A little inspiration'}
          </span>
          <span className="text-zinc-400">{view === 'saved' ? saved.length : 3} ideas</span>
        </div>
        {entries
          .filter((item) => view !== 'saved' || saved.includes(item))
          .map((item, index) => (
            <div
              key={item}
              className="mb-2 flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-3"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-zinc-100 text-xl">
                {['◇', '◯', '△'][index]}
              </span>
              <div className="flex-1">
                <p className="text-xs font-semibold">{item}</p>
                <p className="mt-1 text-[10px] text-zinc-500">{index + 2} min · Daily practice</p>
              </div>
              <button
                aria-label={`${saved.includes(item) ? 'Unsave' : 'Save'} ${item}`}
                aria-pressed={saved.includes(item)}
                onClick={() => toggle(item)}
                className="grid min-h-9 min-w-9 place-items-center rounded-lg"
              >
                <Heart
                  size={14}
                  fill={saved.includes(item) ? primary : 'none'}
                  color={saved.includes(item) ? primary : '#71717a'}
                />
              </button>
            </div>
          ))}
        {view === 'saved' && !saved.length && (
          <p className="rounded-xl border border-dashed p-4 text-xs leading-5 text-zinc-500">
            No saved ideas yet. Explore the collection to find something you like.
          </p>
        )}
      </div>
      <nav
        aria-label="Sample app navigation"
        className="sticky bottom-0 flex border-t border-zinc-200 bg-white px-3 py-2"
      >
        {(['home', 'explore', 'saved'] as const).map((tab) => (
          <button
            aria-pressed={view === tab}
            key={tab}
            onClick={() => setView(tab)}
            className={`flex min-h-10 flex-1 flex-col items-center justify-center gap-1 rounded-lg text-[10px] capitalize ${view === tab ? 'bg-zinc-100 font-semibold' : 'text-zinc-400'}`}
          >
            {tab === 'home' ? (
              <Layers size={14} />
            ) : tab === 'explore' ? (
              <Search size={14} />
            ) : (
              <Heart size={14} />
            )}{' '}
            {tab}
          </button>
        ))}
      </nav>
    </div>
  );
}

function ScreenDemo({ type }: { type: string }) {
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  if (type === 'dashboard') return <SampleApp />;
  if (type === 'login')
    return (
      <form
        className="flex min-h-full flex-col justify-center px-5 pb-7"
        onSubmit={(event) => {
          event.preventDefault();
          setSent(true);
        }}
      >
        <div className="mb-8 grid h-12 w-12 place-items-center rounded-2xl bg-zinc-900 text-2xl text-white">
          m.
        </div>
        <h3 className="text-2xl font-bold">Welcome back.</h3>
        <p className="mb-6 mt-2 text-xs leading-5 text-zinc-500">
          A mobile sign-in screen pattern. No account is created.
        </p>
        <label className="mb-2 text-xs font-medium">Email address</label>
        <input
          aria-label="Sample email"
          required
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="mb-4 min-h-11 rounded-lg border border-zinc-200 bg-white px-3 text-xs"
        />
        <label className="mb-2 text-xs font-medium">Password</label>
        <input
          aria-label="Sample password"
          required
          type="password"
          minLength={8}
          placeholder="At least 8 characters"
          className="min-h-11 rounded-lg border border-zinc-200 bg-white px-3 text-xs"
        />
        <button className="mt-5 min-h-11 rounded-lg bg-zinc-900 text-xs font-semibold text-white">
          Validate form
        </button>
        {sent && (
          <p role="status" className="mt-3 text-xs text-emerald-700">
            Valid sample. Nothing was sent.
          </p>
        )}
      </form>
    );
  if (type === 'chat')
    return (
      <div className="flex min-h-full flex-col px-4">
        <div className="mb-5 border-b border-zinc-200 pb-4 pt-3">
          <p className="text-sm font-semibold">Design circle</p>
          <p className="mt-1 text-[10px] text-zinc-500">A local conversation preview</p>
        </div>
        <div className="flex-1 space-y-4">
          <p className="mr-7 rounded-2xl rounded-tl-sm bg-zinc-200 p-3 text-xs leading-5">
            What if the small details felt a little more thoughtful?
          </p>
          <p className="ml-7 rounded-2xl rounded-tr-sm bg-zinc-900 p-3 text-xs leading-5 text-white">
            Start with space, clarity, and a good button.
          </p>
          {sent && (
            <p className="ml-7 rounded-2xl rounded-tr-sm bg-zinc-900 p-3 text-xs leading-5 text-white">
              {message}
            </p>
          )}
        </div>
        <form
          className="my-4 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (message.trim()) setSent(true);
          }}
        >
          <input
            aria-label="Sample message"
            placeholder="Write a message"
            value={message}
            onChange={(event) => {
              setMessage(event.target.value);
              setSent(false);
            }}
            className="min-w-0 flex-1 rounded-lg border border-zinc-200 bg-white p-3 text-xs"
          />
          <button
            aria-label="Send sample message"
            className="rounded-lg bg-zinc-900 px-3 text-xs text-white"
          >
            Send
          </button>
        </form>
      </div>
    );
  if (type === 'profile')
    return (
      <div className="px-5 py-6">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-zinc-200 text-2xl font-semibold">
          AJ
        </div>
        <h3 className="mt-4 text-center text-xl font-bold">Alex Jordan</h3>
        <p className="mt-1 text-center text-xs text-zinc-500">Designing a little every day.</p>
        <div className="my-7 grid grid-cols-3 text-center">
          {[
            ['12', 'Projects'],
            ['28', 'Ideas'],
            ['4', 'Collections'],
          ].map(([n, label]) => (
            <div key={label}>
              <p className="text-lg font-bold">{n}</p>
              <p className="text-[10px] text-zinc-500">{label}</p>
            </div>
          ))}
        </div>
        <button
          onClick={() => setSent(!sent)}
          className="min-h-11 w-full rounded-lg bg-zinc-900 text-xs font-semibold text-white"
        >
          {sent ? 'Following' : 'Follow designer'}
        </button>
        <div className="mt-7 grid grid-cols-2 gap-3">
          {['◇', '◯', '△', '□'].map((icon) => (
            <div
              key={icon}
              className="grid h-20 place-items-center rounded-xl border border-zinc-200 bg-white text-3xl text-zinc-400"
            >
              {icon}
            </div>
          ))}
        </div>
      </div>
    );
  return (
    <div className="flex min-h-full flex-col px-5 pb-7">
      <div className="my-9 grid h-40 place-items-center">
        <motion.div
          animate={{ rotate: step * 60 }}
          className="grid h-28 w-28 place-items-center rounded-[32px] border border-zinc-300 bg-white shadow-lg"
        >
          <span className="text-6xl text-zinc-800">{['◇', '◯', '△'][step]}</span>
        </motion.div>
      </div>
      <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
        A FRESH START
      </p>
      <h3 className="mb-3 mt-3 text-2xl font-bold leading-tight">
        {
          [
            'Make room for your ideas.',
            'Keep the good things close.',
            'Find your everyday rhythm.',
          ][step]
        }
      </h3>
      <p className="text-xs leading-5 text-zinc-500">
        {
          [
            'A simple space to explore, collect, and create.',
            'Save the details that inspire your next project.',
            'Small steps, thoughtful choices, better days.',
          ][step]
        }
      </p>
      <div className="mt-auto flex gap-2 pt-6">
        {[0, 1, 2].map((index) => (
          <button
            key={index}
            aria-label={`Show introduction ${index + 1}`}
            aria-pressed={step === index}
            onClick={() => setStep(index)}
            className={`h-2 rounded-full ${step === index ? 'w-6 bg-zinc-900' : 'w-2 bg-zinc-300'}`}
          />
        ))}
      </div>
      <button
        onClick={() => setStep((step + 1) % 3)}
        className="mt-5 min-h-11 rounded-lg bg-zinc-900 text-xs font-semibold text-white"
      >
        {step === 2 ? 'Explore again' : 'Continue'}
      </button>
    </div>
  );
}

function QuickCode({ component }: { component: ComponentDefinition }) {
  const [copied, setCopied] = useState(false);
  const code = component.code.expo || component.code.reactNative || '';
  return (
    <Dialog.Root>
      <Dialog.Trigger className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-3 text-xs font-medium">
        <Code2 size={14} />
        View code
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 flex max-h-[80vh] w-[min(760px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 flex-col rounded-2xl border border-border bg-[var(--card)] p-5">
          <Dialog.Title className="pr-10 text-lg font-semibold">{component.name}</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm text-zinc-500">
            Standalone Expo / React Native source. Open the playground to execute it.
          </Dialog.Description>
          <Dialog.Close aria-label="Close code preview" className="absolute right-4 top-4 p-2">
            <X size={18} />
          </Dialog.Close>
          <pre className="my-5 overflow-auto rounded-xl border border-border bg-zinc-50 p-4 text-xs leading-6 dark:bg-zinc-950">
            <code>{code}</code>
          </pre>
          <div className="flex flex-wrap gap-3">
            <button
              className={secondary}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(code);
                  setCopied(true);
                } catch {
                  toast.error('Clipboard unavailable');
                }
              }}
            >
              {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? 'Copied' : 'Copy code'}
            </button>
            <Link className={secondary} href={`/playground/expo?component=${component.slug}`}>
              Open in playground
            </Link>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Counter({ value, label }: { value: number; label: string }) {
  const ref = useRef<HTMLDivElement>(null),
    visible = useInView(ref, { once: true }),
    reduced = useReducedMotion();
  const [count, setCount] = useState(value);
  useEffect(() => {
    if (!visible || reduced) return;
    const start = performance.now();
    let frame = 0;
    const update = (now: number) => {
      const progress = Math.min(1, (now - start) / 700);
      setCount(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [visible, reduced, value]);
  return (
    <div ref={ref}>
      <p className="text-4xl font-semibold tracking-tight sm:text-5xl">{count}</p>
      <p className="mt-3 text-sm text-zinc-500">{label}</p>
    </div>
  );
}

export function LandingExperience({
  screenCount,
  templateCount,
}: {
  screenCount: number;
  templateCount: number;
}) {
  const [framework, setFramework] = useState<'expo' | 'reactNative' | 'flutter'>('expo');
  const [demo, setDemo] = useState(0),
    [themeColor, setThemeColor] = useState('#18181b');
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const timer = setInterval(() => setDemo((value) => (value + 1) % 3), 6000);
    return () => clearInterval(timer);
  }, [reduced]);
  const code =
    framework === 'flutter'
      ? "FilledButton(\n  onPressed: () => setState(() => count++),\n  child: Text('Count: $count'),\n)"
      : '<Pressable\n  onPress={() => setCount(count + 1)}\n  style={styles.button}\n>\n  <Text>Count: {count}</Text>\n</Pressable>';
  const features = [
    {
      icon: Smartphone,
      title: 'Preview every detail',
      text: 'Change device, orientation, text size, and theme.',
      href: '/components',
      visual: '▯ ▯ ▯',
    },
    {
      icon: Layers,
      title: `${components.length} components`,
      text: 'Focused patterns with inspectable source.',
      href: '/components',
      visual: '□ ◇ ◯',
    },
    {
      icon: Menu,
      title: 'Complete screen patterns',
      text: 'Start with a flow, then make it your own.',
      href: '/screens',
      visual: '≡ ▰ ≡',
    },
    {
      icon: Palette,
      title: 'A palette that feels like you',
      text: 'Build and export your own mobile theme.',
      href: '/themes',
      visual: '● ● ●',
    },
    {
      icon: Play,
      title: 'Code you can run',
      text: 'Expo, Flutter Web, and React Native Web.',
      href: '/playground',
      visual: '▶  { }',
    },
    {
      icon: Copy,
      title: 'Copy. Adapt. Create.',
      text: 'Bring the implementation into your project.',
      href: '/components',
      visual: '</>',
    },
    {
      icon: Moon,
      title: 'Both sides of the day',
      text: 'Explore light and dark surfaces throughout.',
      href: '/themes',
      visual: '◐',
    },
    {
      icon: ShieldCheck,
      title: 'Considered interactions',
      text: 'Labels, focus, and comfortable touch targets.',
      href: '/blog/accessible-mobile-ui',
      visual: '✓',
    },
  ];
  const screenItems = [
    ['onboarding', 'A warm welcome', 'intro-carousel'],
    ['login', 'Back to what matters', 'email-sign-in'],
    ['dashboard', 'Your everyday overview', 'finance-dashboard'],
    ['chat', 'Keep the conversation going', 'chat-conversation'],
    ['profile', 'A space of your own', 'profile'],
  ];
  return (
    <div className="overflow-hidden">
      <section className="relative border-b border-border">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[.08] [background-image:radial-gradient(currentColor_1px,transparent_1px)] [background-size:24px_24px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-12 h-[500px] w-[600px] rounded-full bg-fuchsia-600/10 blur-[120px]"
        />
        <div
          className={`${section} relative grid items-center gap-12 py-16 lg:grid-cols-[1.15fr_1fr] lg:py-24`}
        >
          <Reveal>
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-[var(--card)] px-3 py-1.5 text-xs text-zinc-500">
              <span className="h-1.5 w-1.5 rounded-full bg-fuchsia-600" />A workbench for mobile
              interfaces
            </p>
            <h1 className="max-w-[680px] text-[clamp(2.5rem,5.5vw,4.5rem)] font-semibold leading-[1.06] tracking-[-.045em]">
              Small screens.
              <br />
              <span className="text-fuchsia-600">Big possibilities.</span>
            </h1>
            <p className="mt-7 max-w-lg text-lg leading-8 text-zinc-500">
              Build thoughtful mobile apps with ready-made components. Find your starting point,
              feel the interaction, and make the code your own.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/components"
                className="inline-flex min-h-12 items-center justify-center rounded-xl bg-fuchsia-600 px-6 text-sm font-semibold text-white shadow-lg shadow-fuchsia-600/10 transition hover:bg-fuchsia-700"
              >
                Browse Components
              </Link>
              <Link href="/playground" className={secondary}>
                <Code2 size={16} />
                Open Playground
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-5 text-xs text-zinc-500">
              <span className="flex items-center gap-1.5">
                <Check size={13} />
                No account needed
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={13} />
                Editable source
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={13} />
                Local-first workspace
              </span>
            </div>
          </Reveal>
          <Reveal className="relative flex justify-center py-4 lg:justify-end lg:pr-14">
            <motion.div
              animate={reduced ? {} : { y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
            >
              <PhoneShell>
                <SampleApp />
              </PhoneShell>
            </motion.div>
            <div className="absolute -bottom-2 left-0 hidden w-48 rounded-2xl border border-border bg-[var(--card)] p-4 shadow-xl sm:block lg:left-4">
              <p className="mb-3 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                TRY A COMPONENT
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              </p>
              <AnimatePresence mode="wait">
                <motion.div
                  key={demo}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="min-h-20"
                >
                  <ComponentVisualPreview component={featured[demo] || components[0]} />
                </motion.div>
              </AnimatePresence>
              <p className="mt-3 border-t border-border pt-2 text-[10px] text-zinc-400">
                Interactive web pattern
              </p>
            </div>
            <div className="absolute right-0 top-12 hidden rounded-xl border border-border bg-[var(--card)] px-4 py-3 shadow-lg sm:block">
              <p className="flex items-center gap-2 font-mono text-xs">
                <Check className="text-emerald-600" size={14} />
                Ready to make it yours
              </p>
            </div>
          </Reveal>
        </div>
      </section>
      <section className={section}>
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-zinc-500">
            YOUR FRAMEWORK. YOUR WORKFLOW.
          </p>
          <div
            role="tablist"
            aria-label="Example framework"
            className="my-7 flex justify-center gap-3 sm:gap-8"
          >
            {(
              [
                { id: 'flutter', name: 'Flutter', icon: SiFlutter },
                { id: 'reactNative', name: 'React Native', icon: SiReact },
                { id: 'expo', name: 'Expo', icon: SiExpo },
              ] as const
            ).map(({ id, name, icon: Icon }) => (
              <button
                key={id}
                role="tab"
                aria-selected={framework === id}
                onClick={() => setFramework(id)}
                className={`flex min-h-12 items-center gap-2 border-b-2 px-2 pb-3 text-sm font-semibold sm:gap-3 sm:px-5 ${framework === id ? 'border-fuchsia-600 text-fuchsia-600' : 'border-transparent text-zinc-500'}`}
              >
                <Icon size={23} />
                {name}
              </button>
            ))}
          </div>
          <div className="overflow-hidden rounded-xl border border-border bg-zinc-950 text-left text-zinc-200">
            <div className="flex justify-between border-b border-zinc-800 px-5 py-3 font-mono text-xs text-zinc-500">
              <span>{framework === 'flutter' ? 'component.dart' : 'Component.tsx'}</span>
              <span>Same idea. Familiar syntax.</span>
            </div>
            <pre className="overflow-auto p-6 text-sm leading-7">
              <code>{code}</code>
            </pre>
          </div>
        </Reveal>
      </section>
      <section className={`${section} pt-2`}>
        <SectionTitle
          label="A little less groundwork"
          title="Everything around your next idea."
          description="A focused collection of tools for the parts of mobile development you repeat most."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, text, href, visual }, index) => (
            <Reveal key={title} className={index === 0 || index === 3 ? 'lg:col-span-2' : ''}>
              <Link
                href={href}
                className="group relative flex h-full min-h-56 flex-col overflow-hidden rounded-2xl border border-border bg-[var(--card)] p-6 transition hover:border-zinc-400 dark:hover:border-zinc-600"
              >
                <div className="flex items-center justify-between">
                  <Icon size={22} className="text-zinc-500" />
                  <span
                    aria-hidden="true"
                    className="font-mono text-3xl tracking-[.25em] text-zinc-200 transition-transform group-hover:-translate-y-1 dark:text-zinc-700"
                  >
                    {visual}
                  </span>
                </div>
                <h3 className="mt-auto pt-8 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-500">{text}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="border-y border-border bg-zinc-50/70 dark:bg-zinc-900/20">
        <div className={section}>
          <div className="flex flex-wrap items-end justify-between gap-5">
            <SectionTitle
              label="The building blocks"
              title="Give the details a little attention."
              description="Try a switch. Save a card. Open the code. These previews are made to be touched."
            />
            <Link href="/components" className={`${secondary} mb-9`}>
              Explore the library
            </Link>
          </div>
          <div className="flex snap-x gap-5 overflow-x-auto pb-5">
            {featured.map((component) => (
              <article
                key={component.slug}
                className="group w-[280px] shrink-0 snap-start rounded-2xl border border-border bg-[var(--card)] p-5"
              >
                <div className="flex h-48 items-center rounded-xl bg-zinc-100/80 p-4 transition group-hover:bg-zinc-100 dark:bg-zinc-900 dark:group-hover:bg-zinc-800">
                  <ComponentVisualPreview component={component} />
                </div>
                <Link
                  href={`/components/${component.category}/${component.slug}`}
                  className="mt-5 block font-semibold hover:underline"
                >
                  {component.name}
                </Link>
                <p className="mt-1 text-xs text-zinc-500">{component.category} · 3 frameworks</p>
                <QuickCode component={component} />
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className={section}>
        <SectionTitle
          label="From idea to interaction"
          title="A shorter path to your first screen."
          description="Keep the exploration close to the implementation."
        />
        <div className="grid gap-8 md:grid-cols-3">
          {[
            {
              icon: Search,
              title: 'Find your starting point',
              body: 'Browse a familiar pattern or search for the detail your screen is missing.',
            },
            {
              icon: Smartphone,
              title: 'Feel it in a device preview',
              body: 'Try the interaction and inspect the layout at different sizes before adapting it.',
            },
            {
              icon: Code2,
              title: 'Make the source your own',
              body: 'Copy the code or open a supported runtime to edit and run the application.',
            },
          ].map(({ icon: Icon, title, body }) => (
            <Reveal key={title}>
              <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl border border-border">
                <Icon size={21} />
              </div>
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-zinc-500">{body}</p>
            </Reveal>
          ))}
        </div>
      </section>
      <section className={`${section} pt-0`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionTitle
            label="The bigger picture"
            title="Start with a whole experience."
            description="Screen patterns for first impressions, everyday tasks, and the moments in between."
          />
          <Link className={`${secondary} mb-9`} href="/screens">
            Browse screens
          </Link>
        </div>
        <div className="flex snap-x gap-7 overflow-x-auto pb-6">
          {screenItems.map(([type, title, slug]) => (
            <div key={type} className="shrink-0 snap-start">
              <PhoneShell>
                <ScreenDemo type={type} />
              </PhoneShell>
              <Link
                href={`/screens/${slug}`}
                className="mt-5 block text-center text-sm font-medium hover:underline"
              >
                {title}
              </Link>
            </div>
          ))}
        </div>
      </section>
      <section className="border-y border-border bg-zinc-50 dark:bg-zinc-900/25">
        <div className={`${section} grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]`}>
          <Reveal>
            <SectionTitle
              label="A real place to experiment"
              title="Change the code. See what happens."
              description="The playground connects your editor to a real supported runtime. Run working examples, follow errors, and keep your experiments in the local dashboard."
            />
            <Link className={secondary} href="/playground/expo">
              <Play size={15} />
              Try it live
            </Link>
            <p className="mt-4 max-w-md text-xs leading-6 text-zinc-500">
              Expo uses hosted Snack services. Flutter and React Native Web builds use an optional
              isolated worker. Device frames represent browser viewports.
            </p>
          </Reveal>
          <Reveal className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 text-zinc-200">
            <div className="flex justify-between border-b border-zinc-800 px-5 py-3 text-xs text-zinc-500">
              <span className="font-mono">App.tsx</span>
              <Code2 size={15} />
            </div>
            <pre className="overflow-auto p-6 font-mono text-xs leading-7 sm:text-sm">
              <code>
                <span className="text-zinc-500">{'// A small idea, with real state.\n'}</span>
                {
                  'const [count, setCount] = useState(0);\n\nreturn (\n  <Pressable onPress={() => setCount(count + 1)}>\n    <Text>Count: {count}</Text>\n  </Pressable>\n);'
                }
              </code>
            </pre>
            <div className="border-t border-zinc-800 bg-zinc-900 p-6">
              <CounterDemo />
            </div>
          </Reveal>
        </div>
      </section>
      <section className={`${section} grid items-center gap-12 lg:grid-cols-2`}>
        <Reveal className="order-2 flex justify-center lg:order-1">
          <PhoneShell>
            <SampleApp primary={themeColor} />
          </PhoneShell>
        </Reveal>
        <Reveal className="order-1 lg:order-2">
          <SectionTitle
            label="Make it feel like you"
            title="A different palette. A new perspective."
            description="Explore color, shape, spacing, and typography together. Check contrast and export your theme for the framework you use."
          />
          <div className="mb-7 flex gap-3" role="group" aria-label="Sample theme color">
            {[
              { name: 'Mono', value: '#18181b' },
              { name: 'Ocean', value: '#0369a1' },
              { name: 'Forest', value: '#166534' },
              { name: 'Rose', value: '#be123c' },
              { name: 'Slate', value: '#475569' },
            ].map((color) => (
              <button
                key={color.name}
                onClick={() => setThemeColor(color.value)}
                aria-label={`${color.name} theme`}
                aria-pressed={themeColor === color.value}
                style={{ background: color.value }}
                className={`grid h-11 w-11 place-items-center rounded-full border-4 border-[var(--background)] text-white ${themeColor === color.value ? 'outline outline-2 outline-offset-2 outline-fuchsia-600' : ''}`}
              >
                {themeColor === color.value && <Check size={16} />}
              </button>
            ))}
          </div>
          <Link className={secondary} href="/themes">
            <Palette size={16} />
            Open Theme Studio
          </Link>
        </Reveal>
      </section>
      <section className={`${section} pt-0`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionTitle
            label="Good ideas travel"
            title="A place to share the small discoveries."
            description="Explore sample community ideas, save what inspires you, and try creating your own local post."
          />
          <Link className={`${secondary} mb-9`} href="/community">
            Explore community
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {communityPosts.slice(0, 6).map((post) => (
            <Link
              key={post.id}
              href={`/community/${post.id}`}
              className="rounded-2xl border border-border p-5 transition hover:border-zinc-400"
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs dark:bg-zinc-900">
                  {post.category}
                </span>
                <span className="text-xs text-zinc-400">Sample</span>
              </div>
              <h3 className="text-lg font-semibold">{post.title}</h3>
              <p className="mt-3 line-clamp-2 text-sm leading-6 text-zinc-500">
                {post.description}
              </p>
              <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-zinc-100 text-[10px] font-semibold dark:bg-zinc-800">
                  {post.author
                    .split(' ')
                    .map((name) => name[0])
                    .join('')}
                </span>
                {post.author}
              </div>
            </Link>
          ))}
        </div>
        <p className="mt-4 text-xs text-zinc-400">
          Fictional editorial samples. Community actions and submissions are stored only on your
          device.
        </p>
      </section>
      <section className="border-y border-border">
        <div className={`${section} grid grid-cols-2 gap-9 text-center md:grid-cols-4`}>
          <Counter value={components.length} label="Component patterns" />
          <Counter value={screenCount} label="Screen starting points" />
          <Counter value={templateCount} label="Starter app flows" />
          <Counter value={8} label="Theme presets" />
        </div>
      </section>
      <section className={section}>
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-semibold tracking-tight">
            Built around everyday development.
          </h2>
          <p className="mt-3 text-xs text-zinc-500">
            Illustrative developer perspectives · fictional sample quotes
          </p>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4">
          {[
            [
              '“I want to understand the interaction before I move the code into my project.”',
              'Alex · mobile developer',
            ],
            [
              '“A clear starting point leaves more time for the details that make an app ours.”',
              'Sam · product designer',
            ],
            [
              '“Show me the states, the source, and where the browser preview ends.”',
              'Maya · frontend engineer',
            ],
            [
              '“The best component is the one I can explain to the next person on my team.”',
              'Leo · app developer',
            ],
          ].map(([quote, author]) => (
            <blockquote
              key={author}
              className="w-[300px] shrink-0 rounded-2xl border border-border bg-[var(--card)] p-6"
            >
              <p className="text-sm leading-7">{quote}</p>
              <footer className="mt-5 text-xs text-zinc-500">{author} · sample</footer>
            </blockquote>
          ))}
        </div>
      </section>
      <section className={`${section} max-w-3xl pt-0`}>
        <SectionTitle
          label="A few useful answers"
          title="Before you start building."
          description="What lives here, what stays local, and what each preview can tell you."
        />
        <div className="divide-y divide-border">
          {[
            [
              'Do I need an account?',
              'No. Browse components and use the local workspace without signing in. Favorites, project drafts, themes, and demo community actions are stored in this browser.',
            ],
            [
              'Is the phone preview a real emulator?',
              'Library previews are interactive web-twins of the patterns. The playground executes supported source in browser runtimes. An iPhone or Android frame changes the viewport; native device testing requires a real device or an optional native execution host.',
            ],
            [
              'Which frameworks can I use?',
              'The catalog includes Flutter, React Native, and Expo examples. The playground uses Expo Snack for hosted React Native Web execution, plus isolated build workers for Flutter Web and compatible React Native source. Native-only packages need a native build.',
            ],
            [
              'Can I use the site offline?',
              'Previously visited public pages and cached assets can be reopened after the service worker is installed. Local saved data remains in your browser. External runtimes, first-time page loads, and worker requests need the corresponding connection.',
            ],
            [
              'Are community posts public?',
              'Seeded posts are fictional editorial examples. Your submissions, likes, follows, and comments are local demonstrations and are not published to other visitors.',
            ],
            [
              'How do I move a project into my app?',
              'Copy the source or download a project ZIP. Install the required packages in your own project, then test the layout, interactions, accessibility, and native integrations for your target platform.',
            ],
          ].map(([question, answer]) => (
            <details key={question} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-medium">
                {question}
                <ChevronDown
                  size={17}
                  className="shrink-0 text-zinc-500 transition-transform group-open:rotate-180"
                />
              </summary>
              <p className="mt-4 pr-6 text-sm leading-7 text-zinc-500">{answer}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="border-t border-border bg-zinc-50 dark:bg-zinc-900/30">
        <div className={`${section} text-center`}>
          <p className="mb-4 text-xs font-semibold uppercase tracking-[.2em] text-zinc-500">
            A GOOD PLACE TO BEGIN
          </p>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">
            Your next screen starts <span className="text-fuchsia-600">here.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-base leading-7 text-zinc-500">
            Find a pattern that feels right. Then turn it into something only you could make.
          </p>
          <Link className={`${secondary} mt-8`} href="/components">
            Find your first component
          </Link>
        </div>
      </section>
    </div>
  );
}
function CounterDemo() {
  const [count, setCount] = useState(0);
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <p className="text-xs text-zinc-500">INTERACTIVE PATTERN</p>
        <p className="mt-2 text-2xl font-semibold">Count: {count}</p>
      </div>
      <div className="flex gap-2">
        <button
          aria-label="Decrease sample count"
          onClick={() => setCount(count - 1)}
          className="grid h-11 w-11 place-items-center rounded-xl border border-zinc-700 text-xl"
        >
          −
        </button>
        <button
          aria-label="Increase sample count"
          onClick={() => setCount(count + 1)}
          className="grid h-11 w-11 place-items-center rounded-xl bg-white text-xl text-zinc-900"
        >
          +
        </button>
      </div>
    </div>
  );
}
