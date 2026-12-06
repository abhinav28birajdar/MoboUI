import type {
  FeatureSupport,
  PlaygroundFramework,
  PreviewAdapter,
  PreviewFeature,
  PreviewLog,
  PreviewSnapshot,
  ProjectFiles,
  RuntimeMessage,
} from '../types'

export const MAX_LOGS = 300

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

export function validateProjectFiles(files: ProjectFiles): void {
  const entries = Object.entries(files)
  if (entries.length === 0 || entries.length > 40) {
    throw new Error('A project must contain between 1 and 40 files.')
  }
  let bytes = 0
  for (const [path, contents] of entries) {
    if (
      !/^[a-zA-Z0-9][a-zA-Z0-9_./-]*$/.test(path) ||
      path.length > 180 ||
      path.split('/').some(segment => !segment || segment === '.' || segment === '..') ||
      path.startsWith('__moboui') ||
      /(^|\/)(node_modules|\.git)(\/|$)/.test(path) ||
      typeof contents !== 'string'
    ) {
      throw new Error(`Invalid project file path: ${path}`)
    }
    bytes += new TextEncoder().encode(contents).length
  }
  if (bytes > 512 * 1024) throw new Error('Project source exceeds the 512 KiB limit.')
}

/** A message must belong to this iframe, origin, session, and build revision. */
export function isRuntimeMessage(
  event: MessageEvent,
  frame: HTMLIFrameElement | null,
  url: string | undefined,
  sessionId: string | undefined,
  revision: number,
  opaque = false,
): event is MessageEvent<RuntimeMessage> {
  if (!frame?.contentWindow || event.source !== frame.contentWindow || !url || !sessionId) return false
  let origin: string
  try { origin = new URL(url).origin } catch { return false }
  const data = event.data as Partial<RuntimeMessage> | null
  return event.origin === (opaque ? 'null' : origin) && !!data && typeof data === 'object' &&
    data.source === 'moboui-preview' && data.sessionId === sessionId &&
    data.revision === revision && ['ready', 'error', 'log'].includes(data.type ?? '') &&
    (data.message === undefined || typeof data.message === 'string')
}

export abstract class BasePreviewAdapter implements PreviewAdapter {
  abstract readonly framework: PlaygroundFramework
  protected snapshot: PreviewSnapshot = { status: 'idle', logs: [], revision: 0 }
  protected files: ProjectFiles = {}
  protected frame: HTMLIFrameElement | null = null
  protected disposed = false
  private listeners = new Set<(snapshot: PreviewSnapshot) => void>()

  abstract initialize(files: ProjectFiles): Promise<void>
  abstract updateFiles(files: ProjectFiles): Promise<void>
  abstract run(): Promise<void>
  abstract reload(): Promise<void>
  abstract stop(): Promise<void>
  abstract dispose(): Promise<void>

  getStatus() { return this.snapshot.status }
  getLogs() { return [...this.snapshot.logs] }
  getSnapshot() { return this.snapshot }

  subscribe(listener: (snapshot: PreviewSnapshot) => void) {
    this.listeners.add(listener)
    listener(this.snapshot)
    return () => { this.listeners.delete(listener) }
  }

  attachFrame(frame: HTMLIFrameElement | null) { this.frame = frame }

  supports(feature: PreviewFeature): FeatureSupport {
    if (['web', 'live-updates', 'multi-file'].includes(feature)) {
      return { supported: true, reason: 'Runs supported application code in an isolated browser preview.' }
    }
    return {
      supported: false,
      reason: 'Browser previews do not provide native device APIs. Use a local project or the optional Android host.',
    }
  }

  protected emit(patch: Partial<PreviewSnapshot>) {
    if (this.disposed) return
    this.snapshot = { ...this.snapshot, ...patch }
    for (const listener of this.listeners) listener(this.snapshot)
  }

  protected log(type: PreviewLog['type'], message: string) {
    this.emit({ logs: [...this.snapshot.logs, { type, message: message.slice(0, 12000), timestamp: Date.now() }].slice(-MAX_LOGS) })
  }

  protected fail(error: unknown) {
    const message = errorMessage(error)
    this.emit({ status: 'failed', error: message })
    this.log('error', message)
  }

  protected clearListeners() { this.listeners.clear() }
}
