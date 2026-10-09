import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Terminal, ChevronRight, Layers, ArrowLeft } from 'lucide-react'
import { Metadata } from 'next'

import { components } from '@/data/components'
import { ComponentPreview } from '@/components/component-detail/ComponentPreview'
import { CodeTabs } from '@/components/component-detail/CodeTabs'
import { PropsTable } from '@/components/component-detail/PropsTable'
import { RelatedComponents } from '@/components/component-detail/RelatedComponents'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { FrameworkBadge } from '@/components/ui/FrameworkBadge'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const component = components.find(c => c.slug === slug)
  if (!component) return {}
  return {
    title: `${component.name} — MOBOUI Mobile Component`,
    description: component.description,
  }
}

export function generateStaticParams() {
  return components.map(c => ({ slug: c.slug }))
}

export default async function ComponentDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const component = components.find(c => c.slug === slug)
  
  if (!component) {
    notFound()
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center text-xs text-zinc-500 dark:text-zinc-400 gap-1.5 flex-wrap">
        <Link href="/" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Home</Link>
        <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
        <Link href="/components" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Components</Link>
        <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
        <Link href={`/components?category=${component.category}`} className="capitalize hover:text-zinc-900 dark:hover:text-white transition-colors">
          {component.category}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
        <span className="text-zinc-900 dark:text-zinc-200 font-medium">{component.name}</span>
      </nav>

      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-12 pb-8 border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="outline" className="uppercase font-mono tracking-wider text-[10px]">
              {component.category}
            </Badge>
            {component.isNew && <Badge variant="new">New</Badge>}
            {component.isPopular && <Badge variant="popular">Popular</Badge>}
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-zinc-900 dark:text-white tracking-tight mb-4">
            {component.name}
          </h1>

          <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed mb-6">
            {component.description}
          </p>

          <div className="flex items-center gap-4 flex-wrap">
            <span className="text-xs font-medium text-zinc-500">Frameworks:</span>
            <div className="flex gap-2">
              {component.frameworks.map(fw => (
                <FrameworkBadge key={fw} framework={fw} />
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          <Link href="/playground">
            <Button variant="outline" size="md" leftIcon={<Terminal className="w-4 h-4" />}>
              Open in Playground
            </Button>
          </Link>
        </div>
      </div>

      {/* Main Content Sections */}
      <div className="space-y-16">
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Interactive Preview</h2>
            <p className="text-xs text-zinc-500">Rendered in high-fidelity native device frame</p>
          </div>
          <ComponentPreview component={component} />
        </section>

        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Code Implementation</h2>
            <p className="text-xs text-zinc-500">Switch frameworks, copy code, or test in cloud sandbox</p>
          </div>
          <CodeTabs component={component} />
        </section>

        {component.props && component.props.length > 0 && (
          <section>
            <div className="mb-4">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Component Properties</h2>
              <p className="text-xs text-zinc-500">Configuration options and default values</p>
            </div>
            <PropsTable props={component.props} />
          </section>
        )}

        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Related Components</h2>
            <p className="text-xs text-zinc-500">Components frequently used alongside this pattern</p>
          </div>
          <RelatedComponents slugs={component.relatedSlugs} />
        </section>
      </div>

      {/* Mobile Sticky Quick Action */}
      <div className="fixed bottom-6 right-6 md:hidden z-40">
        <Link href="/playground">
          <Button shape="pill" className="shadow-subtle-xl" leftIcon={<Terminal className="w-4 h-4" />}>
            Playground
          </Button>
        </Link>
      </div>
    </div>
  )
}
