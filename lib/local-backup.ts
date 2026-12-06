import { z } from 'zod'
import { localDataSchema, useLocalData } from './local-data'
import { isDraft, type PlaygroundDraft } from './playground/storage'
import { useAppStore } from '@/store/useAppStore'

export const favoritesSchema = z.array(z.string().min(1).max(120)).max(1000)
export const backupSchema = z.object({
  version: z.literal(1), data: localDataSchema, favorites: favoritesSchema,
  recentSearches: z.array(z.string().max(200)).max(5),
  drafts: z.array(z.custom<PlaygroundDraft>(isDraft)).max(3),
})
export type LocalBackup = z.infer<typeof backupSchema>
const frameworks = ['expo', 'flutter', 'react-native'] as const

export function createBackup(): LocalBackup {
  const drafts = frameworks.flatMap(framework => {
    try { const value: unknown = JSON.parse(localStorage.getItem(`moboui-playground-v1:${framework}`) || 'null'); return isDraft(value) && value.framework === framework ? [value] : [] }
    catch { return [] }
  })
  const { favorites, recentSearches } = useAppStore.getState()
  return backupSchema.parse({ version: 1, data: localDataSchema.parse(useLocalData.getState()), favorites, recentSearches, drafts })
}

export function validateBackup(value: unknown): LocalBackup {
  const backup = backupSchema.parse(value)
  if (new Set(backup.drafts.map(draft => draft.framework)).size !== backup.drafts.length) throw new Error('Backup contains duplicate framework drafts.')
  if (JSON.stringify(backup).length > 4_000_000) throw new Error('Backup is too large for browser storage.')
  return backup
}

/** Validate everything, then commit storage before replacing either in-memory store. */
export function restoreBackup(value: unknown): LocalBackup {
  const backup = validateBackup(value)
  const next = new Map<string, string | null>([
    ['moboui-local-v1', JSON.stringify({ state: backup.data, version: 1 })],
    ['moboui-storage', JSON.stringify({ state: { favorites: backup.favorites, recentSearches: backup.recentSearches }, version: 1 })],
    ...frameworks.map(framework => {
      const draft = backup.drafts.find(item => item.framework === framework)
      return [`moboui-playground-v1:${framework}`, draft ? JSON.stringify(draft) : null] as [string, string | null]
    }),
  ])
  const previous = new Map([...next.keys()].map(key => [key, localStorage.getItem(key)]))
  try {
    for (const [key, content] of next) { if (content === null) localStorage.removeItem(key); else localStorage.setItem(key, content) }
  } catch {
    for (const [key, content] of previous) {
      try { if (content === null) localStorage.removeItem(key); else localStorage.setItem(key, content) } catch { /* Browser may reject all writes. */ }
    }
    throw new Error('Browser storage rejected the backup. Free space or download your current data before retrying.')
  }
  useLocalData.setState(backup.data)
  useAppStore.setState({ favorites: backup.favorites, recentSearches: backup.recentSearches })
  return backup
}
