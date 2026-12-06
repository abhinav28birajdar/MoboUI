import type { Snack, SnackDependencies, SnackFile, SnackFiles, SnackState } from 'snack-sdk'
import type { FeatureSupport, PreviewFeature, ProjectFiles } from '../types'
import { BasePreviewAdapter, isRuntimeMessage, validateProjectFiles } from './BasePreviewAdapter'
import { expoWebPlayerUrl } from '../expo-web-player'

/** An ordinary React wrapper runs inside Snack and confirms the user tree mounted. */
export function createExpoRuntimeFiles(files: ProjectFiles, sessionId: string, revision: number, parentOrigin: string): SnackFiles {
  const entry = files['App.tsx'] !== undefined ? 'App.tsx' : files['App.js'] !== undefined ? 'App.js' : undefined
  if (!entry) throw new Error('Expo projects need an App.tsx or App.js default export.')
  const userEntry = `__moboui_user_app.${entry.endsWith('tsx') ? 'tsx' : 'js'}`
  const result: SnackFiles = {}
  for (const [path, contents] of Object.entries(files)) {
    if (path !== 'package.json' && path !== entry) result[path] = { type: 'CODE', contents }
  }
  result[userEntry] = { type: 'CODE', contents: files[entry] }
  result['App.js'] = {
    type: 'CODE',
    contents: `import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import UserApp from './${userEntry}';
const metadata = ${JSON.stringify({ source: 'moboui-preview', sessionId, revision })};
const send = (type, message) => {
  if (typeof window !== 'undefined' && window.parent) {
    window.parent.postMessage({ ...metadata, type, message }, ${JSON.stringify(parentOrigin)});
  }
};
class PreviewBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { send('error', String(error.stack || error.message || error)); }
  render() {
    return this.state.error
      ? <View style={{ padding: 20 }}><Text accessibilityRole="alert">{String(this.state.error.message || this.state.error)}</Text></View>
      : this.props.children;
  }
}
function RuntimeReady() {
  useEffect(() => { send('ready'); }, []);
  return null;
}
export default function MoboUIPreview() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onError = event => send('error', event.message || String(event.error || 'Runtime error'));
    const onRejection = event => send('error', String(event.reason?.stack || event.reason));
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);
  return <PreviewBoundary key={${revision}}><UserApp /><RuntimeReady /></PreviewBoundary>;
}
`,
  }
  return result
}

export function getExpoDependencies(files: ProjectFiles): SnackDependencies {
  if (!files['package.json']) return {}
  let parsed: { dependencies?: Record<string, unknown> }
  try { parsed = JSON.parse(files['package.json']) } catch { throw new Error('package.json contains invalid JSON.') }
  if (!parsed || typeof parsed !== 'object' || (parsed.dependencies !== undefined && (!parsed.dependencies || typeof parsed.dependencies !== 'object' || Array.isArray(parsed.dependencies)))) {
    throw new Error('package.json dependencies must be a package-to-version object.')
  }
  const dependencies: SnackDependencies = {}
  for (const [name, version] of Object.entries(parsed.dependencies ?? {})) {
    if (!/^(?:@[a-z0-9_.-]+\/)?[a-z0-9_.-]+$/.test(name) || typeof version !== 'string' || !/^[0-9a-zA-Z.*^~<>=| -]+$/.test(version) || version.length > 80) {
      throw new Error(`Unsupported dependency declaration: ${name}. Use an npm package name and semver version.`)
    }
    if (!['react', 'react-native', 'expo', 'react-dom', 'react-native-web'].includes(name)) dependencies[name] = { version }
  }
  return dependencies
}

export class ExpoPreviewAdapter extends BasePreviewAdapter {
  readonly framework = 'expo' as const
  private snack?: Snack
  private creatingSnack?: Promise<void>
  private webPreviewRef: { current: Window | null } = { current: null }
  private unsubscribeState?: () => unknown
  private unsubscribeLogs?: () => unknown
  private runtimeTimer?: ReturnType<typeof setTimeout>
  private sessionId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `expo-${Date.now()}-${Math.random()}`
  private operation = 0
  private active = false
  private runtimeFailed = false
  private resolvedDependencies = new Set<string>()

  constructor() {
    super()
    if (typeof window !== 'undefined') window.addEventListener('message', this.onRuntimeMessage)
  }

  async initialize(files: ProjectFiles) {
    validateProjectFiles(files)
    this.files = { ...files }
    this.emit({ status: 'idle', error: undefined })
    this.log('system', 'Run previews your project in the browser. Expo Go connects through Snack.')
  }

  async updateFiles(files: ProjectFiles) {
    validateProjectFiles(files)
    this.files = { ...files }
  }

  override attachFrame(frame: HTMLIFrameElement | null) {
    super.attachFrame(frame)
    this.webPreviewRef.current = frame?.contentWindow ?? null
  }

  private async ensureSnack(webPlayerURL: string | undefined) {
    if (this.snack) return
    if (this.creatingSnack) return this.creatingSnack
    this.creatingSnack = (async () => {
      const { Snack: SnackConstructor } = await import('snack-sdk')
      if (this.disposed) return
      this.snack = new SnackConstructor({
        name: 'MoboUI Playground',
        description: 'A live mobile component preview',
        ...(webPlayerURL ? { webPlayerURL, webPreviewRef: this.webPreviewRef } :
          this.canUseHostedPlayer() ? { webPreviewRef: this.webPreviewRef } : {}),
        codeChangesDelay: -1,
        files: {},
        disabled: true,
      })
      this.unsubscribeState = this.snack.addStateListener(state => this.onSnackState(state))
      this.unsubscribeLogs = this.snack.addLogListener(event => {
        if (!this.active || this.disposed) return
        this.log(event.type === 'error' ? 'error' : event.type === 'warn' ? 'warn' : 'info', event.message)
      })
    })().finally(() => { this.creatingSnack = undefined })
    return this.creatingSnack
  }

  private canUseHostedPlayer() {
    return window.location.origin.startsWith('http://localhost:')
  }

  private onSnackState(state: SnackState) {
    if (!this.active || this.disposed) return
    if (state.url && state.url !== this.snapshot.deviceUrl) this.emit({ deviceUrl: state.url })
    const missing: SnackDependencies = {}
    for (const [name, info] of Object.entries(state.missingDependencies)) {
      if (!state.dependencies[name] && !this.resolvedDependencies.has(name) && this.resolvedDependencies.size < 30) {
        this.resolvedDependencies.add(name)
        missing[name] = { version: info.wantedVersion || '*' }
      }
    }
    if (Object.keys(missing).length) {
      this.log('system', `Resolving Expo dependencies: ${Object.keys(missing).join(', ')}`)
      this.snack?.updateDependencies(missing)
    }
    if (state.webPreviewURL && state.webPreviewURL !== this.snapshot.url) this.emit({ url: state.webPreviewURL })
    for (const [path, file] of Object.entries(state.files)) {
      if (file.error) { this.runtimeFailed = true; this.fail(new Error(`${path}: ${file.error.message}`)); return }
    }
    for (const [name, dependency] of Object.entries(state.dependencies)) {
      if (dependency.error) { this.runtimeFailed = true; this.fail(new Error(`${name}: ${dependency.error.message}`)); return }
    }
    for (const client of Object.values(state.connectedClients)) {
      if (client.platform !== 'web') continue
      if (client.status === 'error' && client.error) {
        this.runtimeFailed = true
        this.clearRuntimeTimer()
        const location = client.error.fileName ? `${client.error.fileName}:${client.error.lineNumber ?? '?'}: ` : ''
        const message = `${location}${client.error.message}`
        if (this.snapshot.error !== message) this.fail(new Error(message))
        return
      }
      if (client.status === 'reloading' && !this.runtimeFailed) this.emit({ status: 'reloading' })
    }
    // A connected SDK client is not proof that the user's React tree rendered.
    // Only our iframe RuntimeReady effect transitions the preview to running.
  }

  async run() {
    const operation = ++this.operation
    this.active = true
    this.runtimeFailed = false
    this.resolvedDependencies.clear()
    this.clearRuntimeTimer()
    this.emit({ status: 'compiling', error: undefined, revision: this.snapshot.revision + 1 })
    try {
      validateProjectFiles(this.files)
      const player = expoWebPlayerUrl()
      if (player && new URL(player).origin === window.location.origin) {
        throw new Error('Configure the Expo web player on a separate HTTPS origin.')
      }
      const runtimeFiles = createExpoRuntimeFiles(this.files, this.sessionId, this.snapshot.revision, window.location.origin)
      const dependencies = getExpoDependencies(this.files)
      await this.ensureSnack(player)
      if (this.disposed || operation !== this.operation || !this.snack) return
      const fileUpdates: Record<string, SnackFile | null> = { ...runtimeFiles }
      for (const path of Object.keys(this.snack.getState().files)) {
        if (!(path in runtimeFiles)) fileUpdates[path] = null
      }
      const dependencyUpdates: Record<string, { version: string } | null> = { ...dependencies }
      for (const name of Object.keys(this.snack.getState().dependencies)) {
        if (!(name in dependencies)) dependencyUpdates[name] = null
      }
      this.snack.updateFiles(fileUpdates)
      this.snack.updateDependencies(dependencyUpdates)
      this.snack.setDisabled(false)
      this.snack.setOnline(true)
      this.snack.sendCodeChanges()
      if (!player && !this.canUseHostedPlayer()) {
        const origin = window.location.origin
        const url = origin + '/browser-preview/runtime.js'
        const payload = JSON.stringify({ files: this.files, origin, sessionId: this.sessionId, revision: this.snapshot.revision }).replace(/</g, '\\u003c')
        const srcDoc = `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src ${origin}/browser-preview/runtime.js 'unsafe-eval'; style-src 'unsafe-inline'; img-src data: blob:; form-action 'none'; base-uri 'none'"><style>html,body,#root{margin:0;height:100%}#root{display:flex;flex-direction:column}</style><div id="root"></div><script type="application/json" id="project">${payload}</script><script src="${url}"></script>`
        this.emit({ status: 'starting', url, srcDoc })
        this.log('system', 'Running the editor files in the built-in React Native Web preview.')
        this.runtimeTimer = setTimeout(() => {
          if (this.active && this.snapshot.status === 'starting') this.fail(new Error('The built-in preview did not start. Check that the browser runtime asset is deployed.'))
        }, 20000)
        return
      }
      const state = this.snack.getState()
      this.emit({ url: state.webPreviewURL, ...(this.runtimeFailed ? {} : { status: 'starting' }) })
      this.log('system', `Sent revision ${this.snapshot.revision} to the Expo web runtime.`)
      this.runtimeTimer = setTimeout(() => {
        if (this.active && !this.disposed && operation === this.operation && this.snapshot.status !== 'running' && this.snapshot.status !== 'failed') {
          this.fail(new Error('Expo did not confirm a render. Check your connection, browser privacy restrictions, and the console. Retry Run or open this code in Snack.'))
        }
      }, 60000)
    } catch (error) {
      if (!this.disposed && operation === this.operation) this.fail(error)
    }
  }

  async reload() {
    await this.run()
    if (this.snapshot.srcDoc) return
    if (!this.active || this.disposed || this.snapshot.status === 'failed') return
    this.emit({ status: 'reloading' })
    this.snack?.reloadConnectedClients()
    // A new iframe document resets app state even if no Snack client has connected yet.
    if (this.frame && this.snapshot.url) this.frame.src = this.snapshot.url
  }

  private onRuntimeMessage = (event: MessageEvent) => {
    if (this.disposed || !this.active ||
      !isRuntimeMessage(event, this.frame, this.snapshot.url, this.sessionId, this.snapshot.revision, Boolean(this.snapshot.srcDoc))) return
    if (event.data.type === 'ready' && !this.runtimeFailed) {
      this.clearRuntimeTimer()
      this.emit({ status: 'running', error: undefined })
    } else if (event.data.type === 'error') {
      this.runtimeFailed = true
      this.clearRuntimeTimer()
      this.fail(new Error(event.data.message || 'The Expo preview encountered a runtime error.'))
    }
  }

  override supports(feature: PreviewFeature): FeatureSupport {
    if (feature === 'hot-reload') return { supported: true, reason: 'Snack sends live source updates to the React Native Web runtime.' }
    return super.supports(feature)
  }

  private clearRuntimeTimer() {
    if (this.runtimeTimer) clearTimeout(this.runtimeTimer)
    this.runtimeTimer = undefined
  }

  async stop() {
    this.active = false
    ++this.operation
    this.clearRuntimeTimer()
    this.snack?.setOnline(false)
    this.snack?.setDisabled(true)
    // Snack's web transport releases its window references on stop. A restart
    // needs a new SDK session rather than re-enabling that disposed transport.
    this.unsubscribeState?.()
    this.unsubscribeLogs?.()
    this.unsubscribeState = undefined
    this.unsubscribeLogs = undefined
    this.snack = undefined
    this.emit({ status: 'stopped', url: undefined, srcDoc: undefined, error: undefined })
  }

  async dispose() {
    this.disposed = true
    await this.stop()
    this.unsubscribeState?.()
    this.unsubscribeLogs?.()
    this.webPreviewRef.current = null
    this.frame = null
    this.clearListeners()
    if (typeof window !== 'undefined') window.removeEventListener('message', this.onRuntimeMessage)
  }
}
