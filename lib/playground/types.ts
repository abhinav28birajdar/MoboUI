export type PlaygroundFramework = 'expo' | 'flutter' | 'react-native'

export type ProjectFiles = Record<string, string>

export type PreviewStatus =
  | 'idle'
  | 'compiling'
  | 'starting'
  | 'running'
  | 'reloading'
  | 'failed'
  | 'stopped'

export interface PreviewLog {
  type: 'info' | 'error' | 'warn' | 'system'
  message: string
  timestamp: number
}

export interface PreviewSnapshot {
  srcDoc?: string
  status: PreviewStatus
  url?: string
  deviceUrl?: string
  logs: PreviewLog[]
  error?: string
  revision: number
}

export type PreviewFeature =
  | 'web'
  | 'live-updates'
  | 'multi-file'
  | 'format'
  | 'native-modules'
  | 'native-android'
  | 'native-ios'
  | 'hot-reload'

export interface FeatureSupport {
  supported: boolean
  reason: string
}

/** Adapters run submitted code in a separate runtime, never in the website. */
export interface PreviewAdapter {
  readonly framework: PlaygroundFramework
  initialize(files: ProjectFiles): Promise<void>
  updateFiles(files: ProjectFiles): Promise<void>
  run(): Promise<void>
  reload(): Promise<void>
  stop(): Promise<void>
  getStatus(): PreviewStatus
  getLogs(): PreviewLog[]
  getSnapshot(): PreviewSnapshot
  subscribe(listener: (snapshot: PreviewSnapshot) => void): () => void
  attachFrame(frame: HTMLIFrameElement | null): void
  supports(feature: PreviewFeature): FeatureSupport
  format?(path: string, contents: string): Promise<string>
  dispose(): Promise<void>
}

export interface PreviewAdapterOptions {
  apiUrl?: string
  /** Optional service gate supplied by the user, not a build-time public secret. */
  accessToken?: string
}

export interface RuntimeMessage {
  source: 'moboui-preview'
  type: 'ready' | 'error' | 'log'
  sessionId: string
  revision: number
  level?: string
  message?: string
}
