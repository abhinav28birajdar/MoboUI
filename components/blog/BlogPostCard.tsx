'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowRight, Clock, Calendar, BookOpen } from 'lucide-react'
import { BlogPost } from '@/types'
import { Card, CardContent } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { formatDate } from '@/lib/utils'

export function BlogPostCard({ post, featured = false }: { post: BlogPost, featured?: boolean }) {
  if (featured) {
    return (
      <Link href={`/blog/${post.slug}`} className="group block">
        <Card className="overflow-hidden border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/60 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-200 shadow-subtle-sm group-hover:shadow-subtle-md">
          <CardContent className="p-0 flex flex-col lg:flex-row">
            {/* Visual Header / Cover Image */}
            <div className="w-full lg:w-1/2 h-64 lg:h-auto bg-zinc-100 dark:bg-zinc-800 relative overflow-hidden flex items-center justify-center">
              {post.coverImage ? (
                <img 
                  src={post.coverImage} 
                  alt={post.title} 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              ) : (
                <div className="p-8 text-center">
                  <div className="w-12 h-12 rounded-xl bg-accent text-white flex items-center justify-center mx-auto mb-3">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                    Featured Article
                  </span>
                </div>
              )}
            </div>

            {/* Content Details */}
            <div className="w-full lg:w-1/2 p-6 sm:p-10 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <Badge variant="new" className="text-xs font-mono uppercase">
                    Featured
                  </Badge>
                  {post.tags.map(tag => (
                    <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                  ))}
                </div>

                <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white mb-3 group-hover:text-accent transition-colors leading-tight">
                  {post.title}
                </h2>

                <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mb-6 leading-relaxed line-clamp-3">
                  {post.excerpt}
                </p>
              </div>

              <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-accent text-white flex items-center justify-center font-bold text-xs shrink-0">
                    {post.author.name[0]}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-zinc-900 dark:text-white">{post.author.name}</p>
                    <p className="text-[11px] text-zinc-500">{formatDate(post.publishedAt)} · {post.readingTime} min read</p>
                  </div>
                </div>

                <span className="text-xs font-semibold text-accent inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Read article <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
    )
  }

  return (
    <Link href={`/blog/${post.slug}`} className="group block h-full">
      <Card className="h-full flex flex-col overflow-hidden border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/60 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-200 shadow-subtle-sm group-hover:shadow-subtle-md group-hover:-translate-y-0.5">
        <CardContent className="p-0 flex-1 flex flex-col">
          {/* Cover / Visual */}
          <div className="h-44 bg-zinc-100 dark:bg-zinc-800 relative overflow-hidden flex items-center justify-center">
            {post.coverImage ? (
              <img 
                src={post.coverImage} 
                alt={post.title} 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
            ) : (
              <div className="text-center p-4">
                <BookOpen className="w-6 h-6 text-zinc-400 mx-auto mb-1" />
                <span className="text-[10px] font-mono uppercase text-zinc-400">Article</span>
              </div>
            )}
          </div>

          <div className="p-5 flex-1 flex flex-col">
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {post.tags.slice(0, 2).map(tag => (
                <Badge key={tag} variant="outline" className="text-[10px] py-0">{tag}</Badge>
              ))}
            </div>

            <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-2 group-hover:text-accent transition-colors leading-snug line-clamp-2">
              {post.title}
            </h3>

            <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-4 line-clamp-2 leading-relaxed">
              {post.excerpt}
            </p>

            <div className="mt-auto pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500">
              <span className="text-[11px]">{formatDate(post.publishedAt)}</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-accent">
                {post.readingTime} min <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
