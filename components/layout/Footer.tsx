'use client';
import Link from 'next/link';
import { Github } from 'lucide-react';
import { toast } from 'sonner';
const groups = {
  Product: [
    ['Components', '/components'],
    ['Screens', '/screens'],
    ['Templates', '/templates'],
    ['Playground', '/playground'],
  ],
  Resources: [
    ['Theme studio', '/themes'],
    ['Icons', '/icons'],
    ['Blog', '/blog'],
    ['Changelog', '/changelog'],
  ],
  Community: [
    ['Explore', '/community'],
    ['Share a local post', '/community/submit'],
    ['Dashboard', '/dashboard'],
    ['About', '/about'],
  ],
  Legal: [
    ['Privacy', '/privacy'],
    ['Terms', '/terms'],
    ['Contact', '/contact'],
  ],
};
export function Footer() {
  return (
    <footer className="border-t border-border bg-zinc-50 py-14 dark:bg-zinc-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[minmax(0,1.4fr)_minmax(0,2fr)]">
          <div className="min-w-0">
            <Link href="/" className="text-xl font-bold tracking-tight">
              MOBOUI<span className="text-fuchsia-600">.</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-zinc-500">
              A thoughtful starting point for your next mobile interface. Explore, experiment, and
              make it yours.
            </p>
            <form
              className="mt-5 flex max-w-sm gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                toast.success('Demo subscription saved on this device. No email was sent.');
                try {
                  localStorage.setItem('moboui-newsletter-demo', 'subscribed');
                } catch {}
                e.currentTarget.reset();
              }}
            >
              <label className="sr-only" htmlFor="newsletter">
                Email address
              </label>
              <input
                id="newsletter"
                type="email"
                required
                placeholder="Your email address"
                className="min-w-0 flex-1 rounded-lg border border-border bg-transparent px-3 py-2 text-sm"
              />
              <button className="rounded-lg border border-border px-3 py-2 text-sm">
                Subscribe
              </button>
            </form>
            <p className="mt-2 text-xs text-zinc-500">
              Local demo. No mailing list or email delivery.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {Object.entries(groups).map(([title, links]) => (
              <div key={title}>
                <h2 className="mb-4 text-sm font-semibold">{title}</h2>
                <ul className="space-y-3">
                  {links.map(([name, href]) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                      >
                        {name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6 text-xs text-zinc-500">
          <span>Built for Flutter, React Native &amp; Expo</span>
          <a
            href="https://github.com/abhinav28birajdar/MoboUI"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2"
          >
            <Github size={16} />
            Source on GitHub
          </a>
          <span>Your workspace stays on this device.</span>
        </div>
      </div>
    </footer>
  );
}
