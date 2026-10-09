import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Clock, Calendar, User, Share2, BookOpen } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Metadata } from 'next'

import { blogPosts } from '@/data/blog-posts'
import { formatDate } from '@/lib/utils'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { CodeBlock } from '@/components/ui/CodeBlock'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const post = blogPosts.find(p => p.slug === slug)
  if (!post) return {}
  return {
    title: `${post.title} — MOBOUI Blog`,
    description: post.excerpt,
  }
}

export function generateStaticParams() {
  return blogPosts.map(p => ({ slug: p.slug }))
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = blogPosts.find(p => p.slug === slug)
  
  if (!post) notFound()

  return (
    <article className="min-h-screen pb-24">
      {/* Article Header */}
      <div className="pt-16 pb-14 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/60 dark:bg-zinc-950/60">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <Link 
            href="/blog" 
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors mb-8"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Articles</span>
          </Link>

          <div className="flex flex-wrap gap-2 mb-6">
            {post.tags.map(tag => (
              <Badge key={tag} variant="outline">{tag}</Badge>
            ))}
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-zinc-900 dark:text-white mb-6 tracking-tight leading-[1.15]">
            {post.title}
          </h1>

          <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 mb-8 leading-relaxed">
            {post.excerpt}
          </p>
          
          <div className="flex items-center gap-4 pt-6 border-t border-zinc-200/80 dark:border-zinc-800/80 flex-wrap">
            <div className="w-11 h-11 rounded-xl bg-accent text-white flex items-center justify-center font-bold text-sm shadow-subtle-sm shrink-0">
              {post.author.name[0]}
            </div>
            <div>
              <p className="font-bold text-zinc-900 dark:text-white text-sm">{post.author.name}</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{post.author.role}</p>
            </div>
            <div className="w-px h-8 bg-zinc-200 dark:bg-zinc-800 hidden sm:block mx-1" />
            <div className="flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {formatDate(post.publishedAt)}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {post.readingTime} min read
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Article Cover Image (if available) */}
      {post.coverImage && (
        <div className="mx-auto max-w-4xl px-4 sm:px-6 -mt-6 mb-8">
          <div className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-subtle-md">
            <img 
              src={post.coverImage} 
              alt={post.title} 
              className="w-full max-h-[420px] object-cover" 
            />
          </div>
        </div>
      )}

      {/* Article Markdown Body */}
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
        <div className="prose prose-zinc dark:prose-invert max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-a:text-accent hover:prose-a:underline prose-p:leading-relaxed prose-pre:p-0 prose-pre:bg-transparent">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              code({ node, inline, className, children, ...props }: any) {
                const match = /language-(\w+)/.exec(className || '')
                return !inline && match ? (
                  <CodeBlock
                    code={String(children).replace(/\n$/, '')}
                    language={match[1]}
                    className="my-6"
                  />
                ) : (
                  <code className={className} {...props}>
                    {children}
                  </code>
                )
              }
            }}
          >
            {post.content}
          </ReactMarkdown>
        </div>

        {/* Footer Navigation */}
        <div className="mt-16 pt-8 border-t border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
          <Link href="/blog">
            <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}>
              Back to Blog
            </Button>
          </Link>
          <Link href="/components">
            <Button size="sm">
              Explore Components
            </Button>
          </Link>
        </div>
      </div>
    </article>
  )
}
