import React from 'react'
import { createRoot } from 'react-dom/client'
import * as jsxRuntime from 'react/jsx-runtime'
import * as Native from 'react-native-web'
import { transform } from 'sucrase'

const { files, sessionId, revision, origin } = JSON.parse(document.getElementById('project').textContent)
const modules = new Map()
const packages = new Map([['react', React], ['react/jsx-runtime', jsxRuntime], ['react-native', Native], ['react-native-web', Native]])
function send(type, message) {
  parent.postMessage({ source: 'moboui-preview', sessionId, revision, type, message }, origin)
}
function load(path) {
  if (modules.has(path)) return modules.get(path).exports
  const module = { exports: {} }
  modules.set(path, module)
  if (path.endsWith('.json')) module.exports = JSON.parse(files[path])
  else {
    const compiled = transform(files[path], { transforms: ['typescript', 'jsx', 'imports'], jsxRuntime: 'automatic', production: true }).code
    const require = name => {
      if (packages.has(name)) return packages.get(name)
      if (!name.startsWith('./') && !name.startsWith('../')) throw Error('Package ' + name + ' requires an Expo device or configured Expo web player.')
      const target = new URL(name, 'https://project.invalid/' + path).pathname.slice(1)
      const match = ['', '.tsx', '.ts', '.jsx', '.js', '.json', '/index.tsx', '/index.ts', '/index.jsx', '/index.js']
        .map(suffix => target + suffix).find(file => Object.hasOwn(files, file))
      if (!match) throw Error('Cannot resolve ' + name + ' from ' + path)
      return load(match)
    }
    new Function('require', 'module', 'exports', compiled)(require, module, module.exports)
  }
  return module.exports
}
function report(error) { send('error', String(error?.message || error)) }
window.addEventListener('error', event => report(event.error || event.message))
window.addEventListener('unhandledrejection', event => report(event.reason))
try {
  const App = load(Object.hasOwn(files, 'App.tsx') ? 'App.tsx' : 'App.js').default
  function Ready() {
    React.useEffect(() => send('ready'), [])
    return React.createElement(App)
  }
  createRoot(document.getElementById('root'), { onUncaughtError: report }).render(React.createElement(Ready))
} catch (error) { report(error) }
