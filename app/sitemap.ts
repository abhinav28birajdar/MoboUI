import type { MetadataRoute } from 'next';
import { components } from '@/data/components';
import { blogPosts } from '@/data/blog-posts';
import { screens } from '@/data/screens';
import { templates } from '@/data/templates';
import { communityPosts } from '@/data/community-posts';
import { siteUrl } from '@/lib/site-url';
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const pages = [
    '',
    '/components',
    '/screens',
    '/templates',
    '/playground',
    '/emulator',
    '/emulator/devices',
    '/emulator/settings',
    '/playground/apk',
    '/playground/android',
    '/playground/java',
    '/playground/kotlin',
    '/playground/compose',
    '/themes',
    '/icons',
    '/community',
    '/blog',
    '/changelog',
    '/about',
    '/contact',
    '/privacy',
    '/terms',
  ];
  return [
    ...pages.map((path) => ({
      url: `${base}${path}`,
      changeFrequency: 'weekly' as const,
      priority: path ? 0.7 : 1,
    })),
    ...[...new Set(components.map((item) => item.category))].map((category) => ({
      url: `${base}/components/${category}`,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
    ...components.map((item) => ({
      url: `${base}/components/${item.category}/${item.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    ...screens.map((item) => ({
      url: `${base}/screens/${item.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    ...templates.map((item) => ({
      url: `${base}/templates/${item.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    ...communityPosts.map((item) => ({
      url: `${base}/community/${item.id}`,
      changeFrequency: 'monthly' as const,
      priority: 0.4,
    })),
    ...blogPosts.map((post) => ({
      url: `${base}/blog/${post.slug}`,
      lastModified: post.updatedAt || post.publishedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    })),
  ];
}
