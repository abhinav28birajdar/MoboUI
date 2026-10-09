'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, Github, ExternalLink, Smartphone, Sparkles, ArrowRight } from 'lucide-react'
import { toast } from 'sonner'

import { communityProjects } from '@/data/community-projects'
import { Card, CardContent } from '../ui/Card'
import { FrameworkBadge } from '../ui/FrameworkBadge'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { fadeInUp, staggerContainer } from '../ui/motion-variants'

export function ShowcaseGrid() {
  const [filter, setFilter] = useState('all')
  const [likes, setLikes] = useState<Record<string, number>>(
    communityProjects.reduce((acc, p) => ({ ...acc, [p.id]: p.likes }), {})
  )
  const [likedProjects, setLikedProjects] = useState<Record<string, boolean>>({})

  const filtered = filter === 'all' 
    ? communityProjects 
    : communityProjects.filter(p => p.framework === filter)

  const handleLike = (id: string, title: string) => {
    if (likedProjects[id]) {
      setLikes(prev => ({ ...prev, [id]: prev[id] - 1 }))
      setLikedProjects(prev => ({ ...prev, [id]: false }))
    } else {
      setLikes(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }))
      setLikedProjects(prev => ({ ...prev, [id]: true }))
      toast.success(`Liked ${title}!`)
    }
  }

  return (
    <section className="py-20 bg-white dark:bg-zinc-950 border-b border-zinc-200/80 dark:border-zinc-800/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white">
              Community Projects
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Applications, design templates, and production systems built with MOBOUI
            </p>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
            {['all', 'flutter', 'react-native', 'expo'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  filter === f 
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-subtle-sm font-semibold' 
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                {f === 'all' ? 'All' : f === 'react-native' ? 'React Native' : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          layout
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((project, idx) => {
              const isLiked = likedProjects[project.id]
              return (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                >
                  <Card className="h-full flex flex-col overflow-hidden border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/60 shadow-subtle-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
                    <CardContent className="p-0 flex-1 flex flex-col">
                      {/* Project Header Mock Visual */}
                      <div className="h-44 bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200/80 dark:border-zinc-800/80 p-4 flex flex-col justify-between relative overflow-hidden">
                        <div className="flex items-center justify-between">
                          <FrameworkBadge framework={project.framework} />
                          <span className="text-[10px] font-mono text-zinc-400">Production App</span>
                        </div>
                        
                        {/* Realistic Mock Visual Graphic */}
                        <div className="self-center w-full max-w-[200px] bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 shadow-subtle-sm">
                          <div className="flex items-center gap-2 mb-1.5">
                            <div className="w-5 h-5 rounded-md bg-accent/20 text-accent flex items-center justify-center text-[10px] font-bold">
                              {project.title.charAt(0)}
                            </div>
                            <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 truncate">{project.title}</span>
                          </div>
                          <div className="h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full w-full mb-1" />
                          <div className="h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full w-2/3" />
                        </div>

                        <div className="text-[10px] text-zinc-400">
                          Built by <span className="text-zinc-700 dark:text-zinc-300 font-medium">@{project.author}</span>
                        </div>
                      </div>

                      <div className="p-5 flex-1 flex flex-col">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h3 className="text-base font-bold text-zinc-900 dark:text-white leading-tight">
                            {project.title}
                          </h3>
                        </div>

                        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mb-4 line-clamp-2">
                          {project.description}
                        </p>

                        <div className="flex flex-wrap gap-1.5 mb-5">
                          {project.tags.map(tag => (
                            <Badge key={tag} variant="outline" className="text-[10px] py-0">{tag}</Badge>
                          ))}
                        </div>

                        <div className="mt-auto pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {project.githubUrl && (
                              <a 
                                href={project.githubUrl} 
                                target="_blank" 
                                rel="noreferrer"
                                className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                                title="GitHub Repository"
                              >
                                <Github className="w-4 h-4" />
                              </a>
                            )}
                            {project.previewUrl && (
                              <a 
                                href={project.previewUrl} 
                                target="_blank" 
                                rel="noreferrer"
                                className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                                title="Live Preview"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            )}
                          </div>

                          <button
                            onClick={() => handleLike(project.id, project.title)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors border ${
                              isLiked 
                                ? 'bg-red-500/10 text-red-500 border-red-500/20' 
                                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white border-zinc-200 dark:border-zinc-800'
                            }`}
                          >
                            <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-red-500' : ''}`} />
                            <span>{likes[project.id] ?? project.likes}</span>
                          </button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}
