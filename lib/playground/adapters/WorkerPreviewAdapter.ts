import type {
  PlaygroundFramework,
  PreviewAdapterOptions,
  PreviewLog,
  PreviewSnapshot,
  ProjectFiles,
} from '../types'
import { BasePreviewAdapter, isRuntimeMessage, MAX_LOGS, validateProjectFiles } from './BasePreviewAdapter'

interface SessionSnapshot extends PreviewSnapshot { id: string; framework: PlaygroundFramework }
interface AuthResult { token: string; expiresAt: number | string }

// Credentials stay in memory, are scoped to the API origin, and never enter a preview URL.
const credentials = new Map<string, { token: string; expiresAt: number }>()

export abstract class WorkerPreviewAdapter extends BasePreviewAdapter {
  protected readonly apiUrl: string
  private readonly accessToken?: string
  private token?: string
  private sessionId?: string
  private creatingSession?: Promise<void>
  private pollingTimer?: ReturnType<typeof setTimeout>
  private runtimeTimer?: ReturnType<typeof setTimeout>
  private operation = 0
  private localLogs: PreviewLog[] = []
  private runtimeFailed = false

  constructor(options: PreviewAdapterOptions = {}) {
    super()
    this.apiUrl = (options.apiUrl ?? process.env.NEXT_PUBLIC_PLAYGROUND_API_URL ?? 'http://localhost:4000').replace(/\/$/, '')
    this.accessToken = options.accessToken
    if (typeof window !== 'undefined') window.addEventListener('message', this.onRuntimeMessage)
  }

  async initialize(files: ProjectFiles) {
    validateProjectFiles(files)
    this.files = { ...files }
    this.emit({ status: 'idle', error: undefined })
    this.log('system', `${this.framework === 'flutter' ? 'Flutter Web' : 'React Native Web'} uses the isolated build service at ${this.apiUrl}.`)
  }

  async updateFiles(files: ProjectFiles) {
    validateProjectFiles(files)
    this.files = { ...files }
  }

  protected async request<T>(path: string, method = 'GET', body?: unknown, keepalive = false): Promise<T> {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 20000)
    try {
      const response = await fetch(`${this.apiUrl}${path}`, {
        method,
        credentials: 'omit',
        cache: 'no-store',
        signal: controller.signal,
        keepalive,
        headers: {
          ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
          ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      })
      if (!response.ok) {
        const result = await response.json().catch(() => ({})) as { error?: string; message?: string }
        if (response.status === 401) {
          credentials.delete(this.apiUrl)
          this.sessionId = undefined
          this.token = undefined
        }
        throw new Error(result.error ?? result.message ?? `Build service returned HTTP ${response.status}.`)
      }
      if (response.status === 204) return undefined as T
      return await response.json() as T
    } catch (error) {
      if (error instanceof TypeError || (error instanceof DOMException && error.name === 'AbortError')) {
        throw new Error(`Build service unavailable at ${this.apiUrl}. Start the playground API and Docker workers; see MOBILE_PLAYGROUND_SETUP.md.`)
      }
      throw error
    } finally {
      clearTimeout(timeout)
    }
  }

  protected async ensureSession() {
    if (this.sessionId) return
    if (this.creatingSession) return this.creatingSession
    this.creatingSession = (async () => {
      const cached = credentials.get(this.apiUrl)
      if (cached && cached.expiresAt > Date.now() + 60000) {
        this.token = cached.token
      } else {
        const auth = await this.request<AuthResult>('/v1/auth', 'POST', this.accessToken ? { accessToken: this.accessToken } : {})
        this.token = auth.token
        const expiresAt = typeof auth.expiresAt === 'number' ? auth.expiresAt : Date.parse(auth.expiresAt)
        credentials.set(this.apiUrl, { token: auth.token, expiresAt })
      }
      if (this.disposed) return
      const session = await this.request<SessionSnapshot>('/v1/sessions', 'POST', { framework: this.framework, files: this.files })
      this.sessionId = session.id
      if (this.disposed) {
        await this.request(`/v1/sessions/${session.id}`, 'DELETE', undefined, true).catch(() => undefined)
        this.sessionId = undefined
      }
    })().finally(() => { this.creatingSession = undefined })
    return this.creatingSession
  }

  async run() { await this.build(false) }
  async reload() { await this.build(true) }

  private async build(reload: boolean) {
    const operation = ++this.operation
    this.runtimeFailed = false
    this.clearTimers()
    this.emit({ status: reload ? 'reloading' : 'compiling', error: undefined })
    try {
      validateProjectFiles(this.files)
      await this.ensureSession()
      if (this.disposed || operation !== this.operation || !this.sessionId) return
      const files = { ...this.files }
      await this.request(`/v1/sessions/${this.sessionId}/files`, 'PATCH', { files })
      if (this.disposed || operation !== this.operation) return
      const session = await this.request<SessionSnapshot>(`/v1/sessions/${this.sessionId}/${reload ? 'reload' : 'build'}`, 'POST', {})
      if (this.disposed || operation !== this.operation) return
      this.applySession(session)
      this.schedulePoll(operation)
    } catch (error) {
      if (!this.disposed && operation === this.operation) this.fail(error)
    }
  }

  private applySession(session: SessionSnapshot) {
    if (session.id !== this.sessionId || session.revision < this.snapshot.revision) return
    if (session.url) {
      const url = new URL(session.url)
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error('The build service returned an invalid preview URL.')
      if (typeof window !== 'undefined' && url.origin === window.location.origin) {
        throw new Error('Preview origin must be isolated from the MoboUI website.')
      }
    }
    const revisionChanged = session.revision !== this.snapshot.revision
    const statusChanged = session.status !== this.snapshot.status
    this.emit({
      status: session.status,
      url: session.url,
      error: session.error,
      revision: session.revision,
      logs: [...session.logs, ...this.localLogs].sort((a, b) => a.timestamp - b.timestamp).slice(-MAX_LOGS),
    })
    if (session.status === 'starting' && (revisionChanged || statusChanged)) {
      if (this.runtimeTimer) clearTimeout(this.runtimeTimer)
      this.runtimeTimer = setTimeout(() => {
        if (this.snapshot.status === 'starting') this.fail(new Error('The build completed, but the preview did not confirm a successful render. Check the console and preview origin configuration.'))
      }, 60000)
    } else if (['running', 'failed', 'stopped'].includes(session.status) && this.runtimeTimer) {
      clearTimeout(this.runtimeTimer)
      this.runtimeTimer = undefined
    }
  }

  private schedulePoll(operation: number) {
    if (this.disposed || operation !== this.operation || !this.sessionId) return
    this.pollingTimer = setTimeout(async () => {
      try {
        const session = await this.request<SessionSnapshot>(`/v1/sessions/${this.sessionId}`)
        if (this.disposed || operation !== this.operation) return
        this.applySession(session)
        if (!['failed', 'stopped'].includes(session.status)) this.schedulePoll(operation)
      } catch (error) {
        if (!this.disposed && operation === this.operation) this.fail(error)
      }
    }, this.snapshot.status === 'running' ? 5000 : 900)
  }

  private onRuntimeMessage = (event: MessageEvent) => {
    const sessionId = this.sessionId
    if (this.disposed || ['idle', 'stopped'].includes(this.snapshot.status) ||
      !sessionId || !isRuntimeMessage(event, this.frame, this.snapshot.url, sessionId, this.snapshot.revision)) return
    const data = event.data
    if (data.type === 'ready') {
      if (this.runtimeFailed) return
      if (this.runtimeTimer) clearTimeout(this.runtimeTimer)
      const operation = this.operation
      void this.request<SessionSnapshot>(`/v1/sessions/${this.sessionId}/ready`, 'POST', { revision: data.revision })
        .then(session => { if (!this.disposed && operation === this.operation) this.applySession(session) })
        .catch(error => { if (!this.disposed && operation === this.operation) this.fail(error) })
    } else if (data.type === 'error') {
      this.runtimeFailed = true
      ++this.operation
      this.clearTimers()
      const message = data.message || 'The preview encountered a runtime error.'
      this.fail(new Error(message))
      void this.request<SessionSnapshot>(`/v1/sessions/${sessionId}/error`, 'POST', {
        revision: data.revision,
        message,
      }).catch(error => {
        if (!this.disposed) {
          this.log('warn', `Could not report the runtime error to the build service: ${error instanceof Error ? error.message : String(error)}`)
        }
      })
    } else {
      const type: PreviewLog['type'] = data.level === 'error' ? 'error' : data.level === 'warn' ? 'warn' : 'info'
      const message = (data.message ?? '').slice(0, 12000)
      this.localLogs = [...this.localLogs, { type, message, timestamp: Date.now() }].slice(-MAX_LOGS)
      this.log(type, message)
    }
  }

  private clearTimers() {
    if (this.pollingTimer) clearTimeout(this.pollingTimer)
    if (this.runtimeTimer) clearTimeout(this.runtimeTimer)
    this.pollingTimer = undefined
    this.runtimeTimer = undefined
  }

  async stop() {
    ++this.operation
    this.clearTimers()
    this.emit({ status: 'stopped', url: undefined, error: undefined })
    try {
      if (this.sessionId) await this.request(`/v1/sessions/${this.sessionId}/stop`, 'POST', {})
    } catch (error) { this.fail(error) }
  }

  async dispose() {
    this.disposed = true
    ++this.operation
    this.clearTimers()
    this.clearListeners()
    this.frame = null
    if (typeof window !== 'undefined') window.removeEventListener('message', this.onRuntimeMessage)
    if (this.sessionId) {
      const id = this.sessionId
      this.sessionId = undefined
      await this.request(`/v1/sessions/${id}`, 'DELETE', undefined, true).catch(() => undefined)
    }
  }
}
