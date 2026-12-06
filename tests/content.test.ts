/** @jest-environment node */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { blogPosts } from '@/data/blog-posts';
import { articleHeadings, headingId } from '@/lib/blog';
import { GET } from '@/app/rss.xml/route';

describe('Authored content and feeds', () => {
  it('keeps every metadata record connected to substantive authored MDX', () => {
    expect(blogPosts.length).toBeGreaterThanOrEqual(8);
    expect(new Set(blogPosts.map((post) => post.slug)).size).toBe(blogPosts.length);
    for (const post of blogPosts) {
      const source = readFileSync(join(process.cwd(), 'content/blog', `${post.slug}.mdx`), 'utf8');
      expect(source.trim()).toBe(post.content.trim());
      expect(source.split(/\s+/).length).toBeGreaterThan(250);
      const headings = articleHeadings(source);
      expect(headings.length).toBeGreaterThanOrEqual(3);
      expect(new Set(headings.map((heading) => heading.id)).size).toBe(headings.length);
      expect(post.readingTime).toBeGreaterThan(0);
      expect(Number.isFinite(Date.parse(post.publishedAt))).toBe(true);
    }
  });
  it('creates stable anchors for punctuation in article headings', () => {
    expect(headingId(' Keep states: explicit & useful! ')).toBe('keep-states-explicit-useful');
    expect(articleHeadings('# Title\n## A first step\nText\n### Detail\n## Next step')).toEqual([
      { title: 'A first step', id: 'a-first-step' },
      { title: 'Next step', id: 'next-step' },
    ]);
  });
  it('publishes an RSS item for each original article with escaped text', async () => {
    const response = GET();
    const xml = await response.text();
    expect(response.headers.get('Content-Type')).toContain('application/rss+xml');
    expect(xml.match(/<item>/g)).toHaveLength(blogPosts.length);
    for (const post of blogPosts) expect(xml).toContain(`/blog/${post.slug}</guid>`);
    expect(xml).not.toContain('<script');
  });
});
