import type { PlaygroundFramework, ProjectFiles } from './types'

export interface PlaygroundDraft {
  framework: PlaygroundFramework
  exampleId: string
  activeFile: string
  files: ProjectFiles
  updatedAt: number
}

const KEY = 'moboui-playground-v1'
const frameworks = ['expo', 'react-native', 'flutter']

export function isSafeProjectPath(path: string): boolean {
  return path.length > 0 && path.length < 180 &&
    /^[a-zA-Z0-9_./-]+$/.test(path) &&
    !path.startsWith('/') && !path.split('/').some(part => !part || part === '.' || part === '..' || part.startsWith('.')) &&
    !['__proto__', 'constructor', 'prototype'].some(part => path.split('/').includes(part))
}

export function isDraft(value: unknown): value is PlaygroundDraft {
  if (!value || typeof value !== 'object') return false
  const item = value as Partial<PlaygroundDraft>
  if (!frameworks.includes(item.framework || '') || typeof item.exampleId !== 'string' ||
      typeof item.activeFile !== 'string' || typeof item.updatedAt !== 'number' ||
      !item.files || typeof item.files !== 'object' || Array.isArray(item.files)) return false
  const entries = Object.entries(item.files)
  return entries.length > 0 && entries.length <= 30 &&
    entries.every(([path, code]) => isSafeProjectPath(path) && typeof code === 'string' && code.length <= 200_000) &&
    entries.reduce((size, [,code]) => size + code.length, 0) <= 500_000 &&
    Object.hasOwn(item.files, item.activeFile)
}

export function readDraft(framework: PlaygroundFramework): PlaygroundDraft | null {
  try {
    const draft: unknown = JSON.parse(localStorage.getItem(`${KEY}:${framework}`) || 'null')
    return isDraft(draft) && draft.framework === framework ? draft : null
  } catch { return null }
}

export function saveDraft(draft: PlaygroundDraft): boolean {
  if (!isDraft(draft)) return false
  try {
    localStorage.setItem(`${KEY}:${draft.framework}`, JSON.stringify(draft))
    return true
  } catch { return false }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function downloadProject(draft: PlaygroundDraft): Promise<void> {
  const { default: JSZip } = await import('jszip')
  const zip = new JSZip()
  Object.entries(draft.files).forEach(([path, content]) => zip.file(path, content))
  zip.file('moboui-project.json', JSON.stringify(draft, null, 2))
  if (draft.framework === 'flutter') {
    zip.file('pubspec.yaml', 'name: moboui_preview\npublish_to: none\nenvironment:\n  sdk: ">=3.5.0 <4.0.0"\ndependencies:\n  flutter:\n    sdk: flutter\nflutter:\n  uses-material-design: true\n')
    zip.file('README.md', 'Run `flutter create --platforms=web,android,ios .`, then `flutter run -d chrome`. The generated platform folders are not included.\n')
  } else {
    zip.file('README.md', draft.framework === 'expo'
      ? 'Import these files into https://snack.expo.dev, or copy them into an Expo project created with `npx create-expo-app`. Add the packages used by your code.\n'
      : 'Copy these source files into a React Native project or a React Native Web bundler project. Browser previews only support web-compatible APIs.\n')
  }
  downloadBlob(await zip.generateAsync({ type: 'blob' }), `moboui-${draft.framework}.zip`)
}
