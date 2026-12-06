import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { MDXRemote } from 'next-mdx-remote/rsc'
import { blogPosts } from '@/data/blog-posts'
import { articleHeadings, headingId } from '@/lib/blog'
import { ArticleActions } from '@/components/blog/ArticleActions'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const post = blogPosts.find(item => item.slug === slug)
  return post ? { title: `${post.title} — MOBOUI Blog`, description: post.excerpt, alternates: { canonical: `/blog/${slug}` }, openGraph: { type: 'article', title: post.title, description: post.excerpt, publishedTime: post.publishedAt } } : {}
}
export function generateStaticParams() { return blogPosts.map(post => ({ slug: post.slug })) }

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = blogPosts.find(item => item.slug === slug)
  if (!post) notFound()
  // Only allowlisted, repository-authored MDX is ever compiled here.
  const source = await readFile(join(process.cwd(), 'content', 'blog', `${post.slug}.mdx`), 'utf8')
  const headings = articleHeadings(source)
  const related = blogPosts.filter(item => item.slug !== slug).sort((a, b) => Number(b.tags.some(tag => post.tags.includes(tag))) - Number(a.tags.some(tag => post.tags.includes(tag)))).slice(0, 3)
  return <article className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
    <header className="max-w-3xl"><Link href="/blog" className="text-sm text-zinc-500 hover:underline">All articles</Link><div className="my-6 flex flex-wrap gap-2">{post.tags.map(tag => <span key={tag} className="rounded-full border px-3 py-1 text-xs">{tag}</span>)}</div><h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">{post.title}</h1><p className="mt-6 text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">{post.excerpt}</p><p className="my-6 text-sm text-zinc-500">{post.author.name} · <time dateTime={post.publishedAt}>{new Date(post.publishedAt).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })}</time> · {post.readingTime} min read</p><ArticleActions /></header>
    <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_240px]"><div className="prose prose-zinc max-w-none dark:prose-invert prose-headings:scroll-mt-24 prose-a:underline-offset-4 prose-pre:overflow-x-auto"><MDXRemote source={source} components={{ h2: ({ children }) => <h2 id={headingId(String(children))}>{children}</h2> }} /></div><aside className="print:hidden"><nav aria-label="Article table of contents" className="sticky top-24 space-y-3 rounded-2xl border p-5"><h2 className="text-sm font-semibold">In this article</h2>{headings.map(heading => <a className="block text-sm text-zinc-500 hover:text-fuchsia-600" href={`#${heading.id}`} key={heading.id}>{heading.title}</a>)}</nav></aside></div>
    <section className="mt-16 border-t pt-10 print:hidden"><h2 className="mb-6 text-2xl font-semibold">Keep reading</h2><div className="grid gap-4 md:grid-cols-3">{related.map(item => <Link key={item.slug} href={`/blog/${item.slug}`} className="rounded-2xl border p-5 hover:border-zinc-400"><h3 className="mb-3 font-semibold">{item.title}</h3><p className="text-sm leading-6 text-zinc-500">{item.excerpt}</p></Link>)}</div></section>
  </article>
}
