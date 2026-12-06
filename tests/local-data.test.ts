import { contrastRatio, localDataSchema, postSchema, settingsSchema, themeSchema, useLocalData } from '../lib/local-data'
import { backupSchema, createBackup, restoreBackup, validateBackup } from '../lib/local-backup'
import { browserStorage } from '../lib/browser-storage'
import { isDraft, isSafeProjectPath } from '../lib/playground/storage'
import { useAppStore } from '../store/useAppStore'

const draft = { framework: 'expo' as const, exampleId: 'counter', activeFile: 'App.tsx', files: { 'App.tsx': 'export default function App() { return null }' }, updatedAt: 1 }
const backup = () => ({ version: 1 as const, data: localDataSchema.parse({}), favorites: ['primary-button'], recentSearches: ['button'], drafts: [draft] })

beforeEach(() => { localStorage.clear(); useLocalData.setState(localDataSchema.parse({})); useAppStore.setState({ favorites: [], recentSearches: [] }); jest.restoreAllMocks() })

describe('local data boundaries', () => {
  test('migrates missing fields to defaults and rejects corrupt persisted fields', () => {
    expect(localDataSchema.parse({ history: [] }).settings.defaultFramework).toBe('expo')
    expect(localDataSchema.safeParse({ projects: 'not-an-array' }).success).toBe(false)
    expect(settingsSchema.safeParse({ defaultDevice: 'nonexistent' }).success).toBe(false)
    expect(settingsSchema.safeParse({ editorFontSize: 99 }).success).toBe(false)
  })
  test('requires safe project filenames and a real active entry', () => {
    expect(isDraft(draft)).toBe(true)
    expect(isDraft({ ...draft, activeFile: 'missing.tsx' })).toBe(false)
    for (const path of ['../secret', '/absolute.tsx', 'folder/../App.tsx', '__proto__/x.tsx', 'C:/file.tsx', '.env']) expect(isSafeProjectPath(path)).toBe(false)
    expect(isSafeProjectPath('components/Card.tsx')).toBe(true)
  })
  test('rejects oversized source files and unsafe imported project paths', () => {
    expect(isDraft({ ...draft, files: { 'App.tsx': 'x'.repeat(200001) } })).toBe(false)
    expect(localDataSchema.safeParse({ projects: [{ ...draft, id: 'p1', name: 'Project', files: { '../App.tsx': 'code' } }] }).success).toBe(false)
  })
  test('validates comments and community forms without mutating on failure', () => {
    expect(() => useLocalData.getState().comment('post', '   ')).toThrow()
    expect(useLocalData.getState().comments).toEqual([])
    expect(postSchema.safeParse({ title: 'x', description: '', framework: 'web' }).success).toBe(false)
  })
  test('theme colors and names are constrained at the import boundary', () => {
    expect(themeSchema.safeParse({ id: 'a', name: '', primary: 'url(javascript:alert(1))' }).success).toBe(false)
  })
})

describe('local interactions', () => {
  test('favorites are unique and survive hydration', async () => {
    useAppStore.getState().addFavorite('primary-button')
    useAppStore.getState().addFavorite('primary-button')
    expect(useAppStore.getState().favorites).toEqual(['primary-button'])
    expect(JSON.parse(localStorage.getItem('moboui-storage')!).state.favorites).toEqual(['primary-button'])
    await useAppStore.persist.rehydrate()
    expect(useAppStore.getState().favorites).toEqual(['primary-button'])
  })
  test('community likes, saves, and follows toggle independently', () => {
    const store = useLocalData.getState()
    store.toggleLike('post'); store.toggleSave('post'); store.toggleFollow('Maya Chen')
    expect(useLocalData.getState()).toMatchObject({ likes: ['post'], savedPosts: ['post'], following: ['Maya Chen'] })
    store.toggleLike('post')
    expect(useLocalData.getState().likes).toEqual([])
    expect(useLocalData.getState().savedPosts).toEqual(['post'])
  })
  test('records repeat visits without counting rapid rerenders as new visits', () => {
    jest.spyOn(Date, 'now').mockReturnValue(100000)
    useLocalData.getState().recordView('primary-button', 'Primary button')
    useLocalData.getState().recordView('primary-button', 'Primary button')
    expect(useLocalData.getState().history).toHaveLength(1)
    jest.spyOn(Date, 'now').mockReturnValue(200000)
    useLocalData.getState().recordView('primary-button', 'Primary button')
    expect(useLocalData.getState().history).toHaveLength(2)
  })
  test('moves a favorite between collections without leaving duplicates', () => {
    const store = useLocalData.getState()
    store.createCollection('First'); store.createCollection('Second')
    const [first, second] = useLocalData.getState().collections
    store.moveToCollection('primary-button', first.id)
    store.moveToCollection('primary-button', second.id)
    expect(useLocalData.getState().collections.map(item => item.slugs)).toEqual([[], ['primary-button']])
  })
  test('saves, renames, duplicates, and removes projects without mutating sources', () => {
    const store = useLocalData.getState(), id = store.saveProject(draft, 'Counter')
    store.renameProject(id, 'Counter study')
    expect(useLocalData.getState().projects[0].name).toBe('Counter study')
    store.saveProject(draft, 'Counter copy'); store.deleteProject(id)
    expect(useLocalData.getState().projects).toHaveLength(1)
    expect(draft.files['App.tsx']).toContain('return null')
  })
})

describe('backup transactions', () => {
  test('exports local data, favorites, and valid drafts but never service credentials', () => {
    localStorage.setItem('moboui-playground-v1:expo', JSON.stringify(draft))
    localStorage.setItem('private-execution-token', 'secret')
    const data = createBackup()
    expect(backupSchema.safeParse(data).success).toBe(true)
    expect(data.drafts).toEqual([draft])
    expect(JSON.stringify(data)).not.toContain('secret')
  })
  test('invalid imports leave both stores and storage unchanged', () => {
    useAppStore.getState().addFavorite('original')
    const before = localStorage.getItem('moboui-storage')
    expect(() => restoreBackup({ ...backup(), data: { projects: 'corrupt' } })).toThrow()
    expect(useAppStore.getState().favorites).toEqual(['original'])
    expect(localStorage.getItem('moboui-storage')).toBe(before)
  })
  test('rejects duplicate drafts for the same framework', () => {
    expect(() => validateBackup({ ...backup(), drafts: [draft, draft] })).toThrow('duplicate')
  })
  test('valid imports restore stores and remove drafts missing from the backup', () => {
    localStorage.setItem('moboui-playground-v1:flutter', 'old')
    restoreBackup(backup())
    expect(useAppStore.getState().favorites).toEqual(['primary-button'])
    expect(localStorage.getItem('moboui-playground-v1:flutter')).toBeNull()
    expect(JSON.parse(localStorage.getItem('moboui-playground-v1:expo')!)).toEqual(draft)
  })
  test('quota failures roll storage back and leave in-memory data untouched', () => {
    useAppStore.getState().addFavorite('original')
    const before = localStorage.getItem('moboui-storage'), original = Storage.prototype.setItem
    let rejected = false
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
      if (key === 'moboui-storage' && !rejected) { rejected = true; throw new DOMException('Quota exceeded', 'QuotaExceededError') }
      return original.call(this, key, value)
    })
    expect(() => restoreBackup(backup())).toThrow('storage rejected')
    expect(localStorage.getItem('moboui-storage')).toBe(before)
    expect(useAppStore.getState().favorites).toEqual(['original'])
  })
  test('ordinary storage errors notify the interface without crashing an interaction', () => {
    const listener = jest.fn(); window.addEventListener('moboui-storage-error', listener)
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked') })
    expect(() => browserStorage.setItem('moboui-test', 'value')).not.toThrow()
    expect(listener).toHaveBeenCalledTimes(1)
    window.removeEventListener('moboui-storage-error', listener)
  })
})

test('contrast ratio uses WCAG linearized luminance', () => {
  expect(contrastRatio('#ffffff', '#000000')).toBe(21)
  expect(contrastRatio('#ffffff', '#ffffff')).toBe(1)
  expect(contrastRatio('#c026d3', '#ffffff')).toBeCloseTo(4.71, 1)
  expect(contrastRatio('#18181b', '#fafafa')).toBeGreaterThan(16)
})
