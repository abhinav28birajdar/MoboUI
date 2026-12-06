// Trusted Vite configuration. User source is transformed, never imported by Node.
import { createServer, normalizePath } from 'vite'
import react from '@vitejs/plugin-react'
import { readFile, mkdir, writeFile, symlink, readdir, unlink, rename } from 'node:fs/promises'
import path from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const work = process.env.WORK_DIR || '/work'
const root = path.join(work, 'project')
const cacheRoot = path.join(work, '.vite')
const input = process.env.PROJECT_INPUT || '/input/project.json'
const dependencies = path.dirname(path.dirname(require.resolve('react/package.json')))
let first
for (let attempt = 0; attempt < 120; attempt++) {
  try { first = JSON.parse(await readFile(input, 'utf8')); break } catch { await new Promise(resolve => setTimeout(resolve, 250)) }
}
if (!first) throw new Error('Initial project source was not supplied.')
const { sessionId, parentOrigin, base, previewOrigin } = first
await mkdir(root, { recursive: true })
await symlink(dependencies, path.join(root, 'node_modules'), 'junction').catch(error => { if (error.code !== 'EEXIST') throw error })

let previous = new Set()
async function sync(request) {
  let changed = false
  for (const [name, content] of Object.entries(request.files)) {
    if (!/^[a-zA-Z0-9][a-zA-Z0-9_./-]*\.(tsx?|jsx?|json|css)$/.test(name) || name.includes('..') || name.includes('node_modules') || name.startsWith('__moboui')) throw new Error('Unsafe source path')
    const target = path.join(root, name)
    await mkdir(path.dirname(target), { recursive: true })
    if (await readFile(target, 'utf8').catch(() => null) !== content) {
      changed = true
      await writeFile(target + '.swap', content)
      await rename(target + '.swap', target)
    }
  }
  for (const old of previous) if (!(old in request.files)) { changed = true; await unlink(path.join(root, old)).catch(() => {}) }
  previous = new Set(Object.keys(request.files))
  return changed
}
await sync(first)
const bridge = `
let revision = ${first.revision}; let failed = false; let mounted = false;
const send = (type, message, level) => parent.postMessage({source:'moboui-preview',sessionId:${JSON.stringify(sessionId)},revision,type,message,level},${JSON.stringify(parentOrigin)});
window.__MOBOUI_READY__=()=>{mounted=true;if(!failed)send('ready')};
window.__MOBOUI_ERROR__=e=>{failed=true;send('error',String(e?.stack||e?.message||e))};
addEventListener('error',e=>window.__MOBOUI_ERROR__(e.error||e.message));
addEventListener('unhandledrejection',e=>window.__MOBOUI_ERROR__(e.reason));
for(const level of ['log','info','warn','error']){const original=console[level].bind(console);console[level]=(...args)=>{original(...args);send('log',args.map(x=>{try{return typeof x==='string'?x:JSON.stringify(x)}catch{return String(x)}}).join(' ').slice(0,6000),level)}}
if(import.meta.hot){
 import.meta.hot.on('moboui:revision',data=>{revision=data.revision;failed=false;mounted=false;window.dispatchEvent(new Event('moboui:retry'))});
 import.meta.hot.on('moboui:unchanged',()=>window.__MOBOUI_READY__());
 import.meta.hot.on('vite:beforeUpdate',()=>{failed=false});
 import.meta.hot.on('vite:afterUpdate',()=>requestAnimationFrame(()=>requestAnimationFrame(()=>window.__MOBOUI_READY__())));
 import.meta.hot.on('vite:error',data=>window.__MOBOUI_ERROR__(data.err?.message||data));
}
// Repeat acknowledgements to cover the race between HTTP state and HMR delivery.
setInterval(()=>{if(mounted&&!failed)send('ready')},2000);
`
await writeFile(path.join(root, '__moboui_bridge.js'), bridge)
await writeFile(path.join(root, '__moboui_entry.tsx'), `import './__moboui_bridge.js';
import React from 'react'; import {createRoot} from 'react-dom/client'; import App from './App';
class Boundary extends React.Component {state={error:null}; static getDerivedStateFromError(error){return {error}}; componentDidCatch(error){window.__MOBOUI_ERROR__(error)}; reset=()=>this.setState({error:null});componentDidMount(){window.addEventListener('moboui:retry',this.reset)};componentWillUnmount(){window.removeEventListener('moboui:retry',this.reset)};render(){return this.state.error?<pre role="alert">{String(this.state.error)}</pre>:this.props.children}}
function Ready(){React.useEffect(()=>window.__MOBOUI_READY__(),[]);return <App/>}
createRoot(document.getElementById('root')).render(<Boundary><Ready/></Boundary>);`)
await writeFile(path.join(root, 'index.html'), '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body,#root{height:100%;margin:0}#root{display:flex;flex-direction:column}body{font-family:system-ui}</style></head><body><div id="root"></div><script type="module" src="/__moboui_entry.tsx"></script></body></html>')
const preview = new URL(previewOrigin)
const allowed = ['react', 'react-dom', 'react-native', 'react-native-web', '@react-navigation/native', '@react-navigation/bottom-tabs', 'react-native-safe-area-context', 'react-native-screens', 'react-native-svg', 'lucide-react-native']
const server = await createServer({
  configFile: false, envFile: false, root, base,
  cacheDir: cacheRoot,
  resolve: { alias: { 'react-native': 'react-native-web' }, dedupe: ['react', 'react-dom'], extensions: ['.web.tsx', '.web.ts', '.web.jsx', '.web.js', '.mjs', '.js', '.ts', '.jsx', '.tsx', '.json'] },
  define: { __DEV__: 'true', 'process.env.NODE_ENV': '"development"' },
  plugins: [
    { name: 'moboui-source-boundary', enforce: 'pre', resolveId(source, importer) {
      if (!importer || importer.includes('node_modules') || normalizePath(importer).startsWith(normalizePath(cacheRoot) + '/') || importer.endsWith('.html') || source.startsWith('\0') || source === '/@react-refresh' || source === '/@vite/client') return
      const normalized = normalizePath(source.replace(/^\/@fs\//, ''))
      if (normalized.startsWith(normalizePath(root) + '/') || normalized.startsWith(normalizePath(dependencies) + '/') || normalized.startsWith(normalizePath(cacheRoot) + '/')) return
      if (source.startsWith('.')) {
        const target = normalizePath(path.resolve(path.dirname(importer.split('?')[0]), source))
        if (target.startsWith(normalizePath(root) + '/')) return
        throw new Error('Imports outside the project are not supported.')
      }
      // Vite resolves root-relative URL imports inside root. Its strict fs allowlist
      // applies to /@fs requests; reject explicit outside-filesystem imports here.
      if (source.startsWith('/') && !source.startsWith('/@fs/')) return
      if (allowed.some(pkg => source === pkg || source.startsWith(pkg + '/'))) return
      throw new Error('Unsupported package "' + source + '". Use a package included in this worker image or Expo Snack. Native modules require Android.')
    } },
    react({ include: /\.[jt]sx?$/, exclude: /(?:node_modules|[\\/]\.vite[\\/])/ }),
  ],
  optimizeDeps: { include: ['react', 'react-dom/client', 'react-native-web'], esbuildOptions: { loader: { '.js': 'jsx' } } },
  esbuild: { loader: 'tsx', include: /\.[jt]sx?$/, exclude: /(?:node_modules|[\\/]\.vite[\\/])/ },
  server: { host: '0.0.0.0', port: Number(process.env.VITE_PORT || 5173), strictPort: true, cors: false,
    allowedHosts: ['localhost', '127.0.0.1', preview.hostname],
    fs: { strict: true, allow: [root, dependencies, cacheRoot] },
    hmr: { host: preview.hostname, protocol: preview.protocol === 'https:' ? 'wss' : 'ws', clientPort: Number(preview.port || (preview.protocol === 'https:' ? 443 : 80)), path: 'hmr' },
  },
})
await server.listen()
console.log('MOBOUI_VITE_READY')
let revision = first.revision
let syncing = false
const timer = setInterval(async () => {
  if (syncing) return
  syncing = true
  try {
    const request = JSON.parse(await readFile(input, 'utf8'))
    if (request.revision !== revision) {
      server.ws.send({ type: 'custom', event: 'moboui:revision', data: { revision: request.revision } })
      const changed = await sync(request); revision = request.revision
      if (!changed) server.ws.send({ type: 'custom', event: 'moboui:unchanged', data: {} })
    }
  } catch (error) { console.error(error.message) }
  finally { syncing = false }
}, 250)
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, async () => { clearInterval(timer); await server.close(); process.exit(0) })
