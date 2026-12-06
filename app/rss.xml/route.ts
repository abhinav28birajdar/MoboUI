import { blogPosts } from '@/data/blog-posts'
import { siteUrl } from '@/lib/site-url'
export const dynamic = 'force-static'
const escapeXml = (text: string) => text.replace(/[<>&"']/g, character => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[character] || character))
export function GET() {
  const base = siteUrl()
  const items = blogPosts.map(post => `<item><title>${escapeXml(post.title)}</title><link>${base}/blog/${post.slug}</link><guid isPermaLink="true">${base}/blog/${post.slug}</guid><description>${escapeXml(post.excerpt)}</description><pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>${post.tags.map(tag => `<category>${escapeXml(tag)}</category>`).join('')}</item>`).join('')
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>MOBOUI product notes</title><link>${base}/blog</link><description>Practical notes on mobile interface engineering.</description><language>en</language>${items}</channel></rss>`, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } })
}
