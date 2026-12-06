'use client';
import { Command } from 'cmdk';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import Fuse from 'fuse.js';
import { components } from '@/data/components';
import { useAppStore } from '@/store/useAppStore';
import { navigation } from './Navbar';
export function CommandSearchModal() {
  const { isSearchOpen, setSearchOpen } = useAppStore(),
    [query, setQuery] = useState(''),
    router = useRouter(),
    { resolvedTheme, setTheme } = useTheme();
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(!useAppStore.getState().isSearchOpen);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [setSearchOpen]);
  const list = query
    ? new Fuse(components, { keys: ['name', 'description', 'tags', 'category'], threshold: 0.35 })
        .search(query)
        .slice(0, 12)
        .map((r) => r.item)
    : components.slice(0, 8);
  const navigate = (href: string) => {
    setSearchOpen(false);
    setQuery('');
    router.push(href);
  };
  return (
    <Command.Dialog
      open={isSearchOpen}
      onOpenChange={setSearchOpen}
      label="Search MoboUI"
      shouldFilter={false}
      className="command-dialog"
    >
      <Command.Input
        aria-label="Search pages and components"
        value={query}
        onValueChange={setQuery}
        placeholder="Search components, pages, and actions…"
        className="w-full border-b border-border bg-transparent p-5 text-base outline-none"
      />
      <Command.List className="max-h-[60vh] overflow-y-auto p-3">
        <Command.Empty className="p-5 text-zinc-500">
          No matches. Try a category or component name.
        </Command.Empty>
        <Command.Group heading="Components">
          {list.map((item) => (
            <Command.Item
              key={item.slug}
              value={item.slug}
              onSelect={() => navigate(`/components/${item.category}/${item.slug}`)}
              className="command-item"
            >
              <span>{item.name}</span>
              <span className="text-xs text-zinc-500">{item.category}</span>
            </Command.Item>
          ))}
        </Command.Group>
        <Command.Group heading="Pages">
          {[
            ...navigation,
            ['Icons', '/icons'],
            ['Dashboard', '/dashboard'],
            ['Saved projects', '/dashboard/projects'],
          ]
            .filter(([name]) => !query || name.toLowerCase().includes(query.toLowerCase()))
            .map(([name, href]) => (
              <Command.Item
                key={href}
                value={href}
                onSelect={() => navigate(href)}
                className="command-item"
              >
                {name}
              </Command.Item>
            ))}
        </Command.Group>
        <Command.Group heading="Actions">
          <Command.Item
            className="command-item"
            onSelect={() => {
              setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
              setSearchOpen(false);
            }}
          >
            Toggle theme
          </Command.Item>
          <Command.Item
            className="command-item"
            onSelect={() =>
              navigate(
                `/components/${components[Math.floor(Math.random() * components.length)].slug}`
              )
            }
          >
            Random component
          </Command.Item>
        </Command.Group>
      </Command.List>
      <p className="border-t border-border px-5 py-3 text-xs text-zinc-500">
        ↑ ↓ to navigate · Enter to open · Esc to close
      </p>
    </Command.Dialog>
  );
}
