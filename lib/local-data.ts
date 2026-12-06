'use client'

import { z } from 'zod'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { isDraft, type PlaygroundDraft } from './playground/storage'
import { browserStorage } from './browser-storage'

export const communityCategories = ['Components', 'Screens', 'Animations', 'Templates', 'Themes', 'Tips'] as const
export const postSchema = z.object({
  id: z.string().min(1).max(100), title: z.string().trim().min(5).max(90),
  description: z.string().trim().min(20).max(2000),
  framework: z.enum(['expo', 'flutter', 'react-native']),
  category: z.enum(communityCategories), code: z.string().min(20).max(100000),
  tags: z.array(z.string().trim().min(1).max(24)).max(6),
  author: z.string().max(70), createdAt: z.number().finite(),
  componentSlug: z.string().max(100).optional(), likes: z.number().int().nonnegative(),
  views: z.number().int().nonnegative(), local: z.boolean().optional(),
})
export type CommunityPost = z.infer<typeof postSchema>
export const themeSchema = z.object({
  id: z.string().max(100), name: z.string().trim().min(1).max(60),
  primary: z.string().regex(/^#[\da-f]{6}$/i), secondary: z.string().regex(/^#[\da-f]{6}$/i),
  surface: z.string().regex(/^#[\da-f]{6}$/i), background: z.string().regex(/^#[\da-f]{6}$/i),
  text: z.string().regex(/^#[\da-f]{6}$/i), radius: z.number().min(0).max(32),
  density: z.enum(['compact', 'comfortable', 'spacious']), font: z.enum(['system', 'serif', 'monospace']),
  elevation: z.enum(['flat', 'soft', 'raised']), dark: z.boolean(),
})
export type SavedTheme = z.infer<typeof themeSchema>
const projectSchema = z.custom<PlaygroundDraft>(isDraft, 'Invalid playground project').and(z.object({ id: z.string().max(100), name: z.string().trim().min(1).max(80) }))
export type SavedProject = z.infer<typeof projectSchema>
export const settingsSchema = z.object({
  theme: z.enum(['system', 'light', 'dark']).default('system'), accentIntensity: z.number().min(50).max(100).default(100),
  defaultFramework: z.enum(['expo', 'flutter', 'react-native']).default('expo'), defaultDevice: z.enum(['iphone15', 'iphonese', 'pixel8', 'galaxys24', 'androidsmall', 'ipadmini', 'foldable']).default('iphone15'),
  editorFontSize: z.number().int().min(12).max(24).default(14), animations: z.boolean().default(true),
})
export const localDataSchema = z.object({
  history: z.array(z.object({ slug: z.string().max(120), name: z.string().max(150), viewedAt: z.number().finite() })).max(500).default([]),
  likes: z.array(z.string().max(100)).max(1000).default([]), savedPosts: z.array(z.string().max(100)).max(1000).default([]),
  following: z.array(z.string().max(70)).max(1000).default([]), posts: z.array(postSchema).max(100).default([]),
  comments: z.array(z.object({ id: z.string().max(100), postId: z.string().max(100), text: z.string().trim().min(1).max(2000), createdAt: z.number().finite() })).max(500).default([]),
  collections: z.array(z.object({ id: z.string().max(100), name: z.string().trim().min(1).max(50), slugs: z.array(z.string().max(120)).max(500) })).max(50).default([]),
  projects: z.array(projectSchema).max(50).default([]), themes: z.array(themeSchema).max(50).default([]),
  settings: settingsSchema.default(() => settingsSchema.parse({})), tourComplete: z.boolean().default(false),
})
export type LocalData = z.infer<typeof localDataSchema>
type LocalActions = {
  recordView: (slug: string, name: string) => void
  clearHistory: () => void
  toggleLike: (id: string) => void
  toggleSave: (id: string) => void
  toggleFollow: (author: string) => void
  submitPost: (post: CommunityPost) => void
  comment: (postId: string, text: string) => void
  createCollection: (name: string) => void
  renameCollection: (id: string, name: string) => void
  deleteCollection: (id: string) => void
  moveToCollection: (slug: string, id: string) => void
  saveProject: (draft: PlaygroundDraft, name: string) => string
  renameProject: (id: string, name: string) => void
  deleteProject: (id: string) => void
  addTheme: (theme: SavedTheme) => void
  deleteTheme: (id: string) => void
  updateSettings: (settings: Partial<LocalData['settings']>) => void
  completeTour: () => void
  importData: (data: unknown) => void
  reset: () => void
}
const toggle = (items: string[], id: string) => items.includes(id) ? items.filter(item => item !== id) : [...items, id]
const uid = () => crypto.randomUUID()
export const useLocalData = create<LocalData & LocalActions>()(persist((set) => ({
  ...localDataSchema.parse({}),
  recordView: (slug, name) => set(state => ({ history: [{ slug, name, viewedAt: Date.now() }, ...state.history.filter(item => item.slug !== slug || Date.now() - item.viewedAt > 60000)].slice(0, 500) })),
  clearHistory: () => set({ history: [] }),
  toggleLike: id => set(state => ({ likes: toggle(state.likes, id) })),
  toggleSave: id => set(state => ({ savedPosts: toggle(state.savedPosts, id) })),
  toggleFollow: author => set(state => ({ following: toggle(state.following, author) })),
  submitPost: post => set(state => ({ posts: [postSchema.parse(post), ...state.posts].slice(0, 100) })),
  comment: (postId, text) => { const entry = { id: uid(), postId, text: text.trim(), createdAt: Date.now() }; localDataSchema.shape.comments.unwrap().element.parse(entry); set(state => ({ comments: [...state.comments, entry].slice(-500) })) },
  createCollection: name => { const collection = localDataSchema.shape.collections.unwrap().element.parse({ id: uid(), name, slugs: [] }); set(state => ({ collections: [...state.collections, collection].slice(-50) })) },
  renameCollection: (id, name) => { const validName = z.string().trim().min(1).max(50).parse(name); set(state => ({ collections: state.collections.map(item => item.id === id ? { ...item, name: validName } : item) })) },
  deleteCollection: id => set(state => ({ collections: state.collections.filter(item => item.id !== id) })),
  moveToCollection: (slug, id) => set(state => ({ collections: state.collections.map(item => ({ ...item, slugs: item.id === id ? [...new Set([...item.slugs, slug])] : item.slugs.filter(value => value !== slug) })) })),
  saveProject: (draft, name) => { const id = uid(); const project = projectSchema.parse({ ...draft, id, name }); set(state => ({ projects: [project, ...state.projects].slice(0, 50) })); return id },
  renameProject: (id, name) => { const validName = z.string().trim().min(1).max(80).parse(name); set(state => ({ projects: state.projects.map(item => item.id === id ? { ...item, name: validName } : item) })) },
  deleteProject: id => set(state => ({ projects: state.projects.filter(item => item.id !== id) })),
  addTheme: theme => { const value = themeSchema.parse(theme); set(state => ({ themes: [value, ...state.themes.filter(item => item.id !== value.id)].slice(0, 50) })) },
  deleteTheme: id => set(state => ({ themes: state.themes.filter(item => item.id !== id) })),
  updateSettings: settings => set(state => ({ settings: settingsSchema.parse({ ...state.settings, ...settings }) })),
  completeTour: () => set({ tourComplete: true }),
  importData: data => set(localDataSchema.parse(data)),
  reset: () => set(localDataSchema.parse({})),
}), {
  name: 'moboui-local-v1', version: 1, storage: createJSONStorage(() => browserStorage),
  partialize: state => localDataSchema.parse(state),
  merge: (persisted, current) => { const result = localDataSchema.safeParse(persisted); return { ...current, ...(result.success ? result.data : {}) } },
  migrate: persisted => { const result = localDataSchema.safeParse(persisted); return result.success ? result.data : localDataSchema.parse({}) },
}))

/** WCAG relative luminance contrast ratio, independent of presentation. */
export function contrastRatio(first: string, second: string): number {
  const luminance = (hex: string) => {
    const values = [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16) / 255).map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
    return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722
  }
  const a = luminance(first), b = luminance(second)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}
