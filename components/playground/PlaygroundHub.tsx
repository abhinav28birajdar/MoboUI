'use client';
import Link from 'next/link';
import { Code2, Smartphone, Layers } from 'lucide-react';
import { useLocalData } from '@/lib/local-data';
import { getExamples } from '@/lib/playground/examples';
import { AndroidHost } from './AndroidHost';
export function PlaygroundHub() {
  const projects = useLocalData((s) => s.projects);
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-widest text-fuchsia-600">
        Make it interactive
      </p>
      <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl">Your ideas. Real code.</h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-zinc-500">
        Choose your framework, start from a working example, and see your changes in a mobile-sized
        browser preview.
      </p>
      <div className="mt-12 grid gap-5 lg:grid-cols-3">
        {(
          [
            {
              id: 'expo',
              title: 'Expo Snack',
              icon: Smartphone,
              description:
                'React Native Web powered by Expo’s hosted Snack runtime. Edit files, add dependencies, and preview online.',
            },
            {
              id: 'flutter',
              title: 'Flutter Web',
              icon: Layers,
              description:
                'Compile real Dart with an isolated Flutter worker. Export to DartPad or your local Flutter project.',
            },
            {
              id: 'react-native',
              title: 'React Native Web',
              icon: Code2,
              description:
                'Run web-compatible React Native components in an isolated build. Native APIs need a native development environment.',
            },
          ] as const
        ).map(({ id, title, icon: Icon, description }) => (
          <article key={id} className="rounded-2xl border border-border bg-[var(--card)] p-7">
            <Icon size={28} className="text-zinc-500" />
            <h2 className="mt-6 text-2xl font-semibold">{title}</h2>
            <p className="mt-3 min-h-24 text-sm leading-7 text-zinc-500">{description}</p>
            <Link
              href={`/playground/${id}`}
              className={`mt-6 inline-flex rounded-lg px-4 py-3 text-sm font-semibold ${id === 'expo' ? 'bg-fuchsia-600 text-white hover:bg-fuchsia-700' : 'border border-border hover:bg-zinc-100 dark:hover:bg-zinc-800'}`}
            >
              Open {title}
            </Link>
          </article>
        ))}
      </div>
      <section className="mt-10 rounded-2xl border border-border p-6">
        <h2 className="text-2xl font-semibold">Real Android emulator</h2>
        <p className="mt-3 text-sm text-zinc-500">Install a standalone APK, interact with the device, view app logs, and save a screenshot.</p>
        <Link href="/playground/apk" className="mt-5 inline-flex rounded-lg bg-fuchsia-600 px-4 py-3 text-sm font-semibold text-white hover:bg-fuchsia-700">Open APK playground</Link>
      </section>
      <AndroidHost />
      <section className="mt-14">
        <h2 className="text-2xl font-semibold">Start with something useful</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {getExamples('expo')
            .filter((e) => !e.id.includes('error'))
            .map((e) => (
              <div className="rounded-xl border border-border p-5" key={e.id}>
                <h3 className="font-semibold">{e.name}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-500">{e.description}</p>
                <div className="mt-4 flex flex-wrap gap-3 text-sm">
                  {(['expo', 'flutter', 'react-native'] as const).map((f) => (
                    <Link
                      className="underline underline-offset-4"
                      href={`/playground/${f}?example=${e.id}`}
                      key={f}
                    >
                      {f === 'react-native' ? 'RN Web' : f === 'expo' ? 'Expo' : 'Flutter'}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
        </div>
      </section>
      <section className="mt-14">
        <h2 className="text-2xl font-semibold">Continue a saved project</h2>
        {projects.length ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {projects.slice(0, 6).map((p) => (
              <Link
                key={p.id}
                href={`/playground/${p.framework}?project=${p.id}`}
                className="rounded-xl border border-border p-5"
              >
                <h3 className="font-semibold">{p.name}</h3>
                <p className="mt-2 text-sm text-zinc-500">{p.framework} · saved on this device</p>
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-zinc-500">
            Save a project from the editor and it will be waiting here. No account needed.
          </p>
        )}
      </section>
    </div>
  );
}
