'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const esbuild = require('esbuild');

async function buildProject({ files }, work = '/work') {
  const project = path.join(work, 'project'); const output = path.join(work, 'output');
  await fs.mkdir(project, { recursive: true }); await fs.mkdir(output, { recursive: true });
  for (const [name, content] of Object.entries(files)) {
    if (!/^[\w/-]+\.(tsx?|jsx?|json|css)$/.test(name) || name.includes('..') || name.includes('node_modules')) throw new Error('Unsafe source path.');
    const target = path.join(project, name); await fs.mkdir(path.dirname(target), { recursive: true }); await fs.writeFile(target, content);
  }
  // No project manifests, lifecycle hooks, user plugins, downloads or host imports.
  const entry = `import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
class Boundary extends React.Component { constructor(props) { super(props); this.state={error:null}; } static getDerivedStateFromError(error) { return {error}; } componentDidCatch(error) { window.__MOBOUI_ERROR__(error); } render() { return this.state.error ? React.createElement('pre',{style:{color:'#b91c1c',whiteSpace:'pre-wrap'}},String(this.state.error)) : this.props.children; } }
function Ready() { React.useEffect(() => { window.__MOBOUI_READY__(); }, []); return React.createElement(App); }
createRoot(document.getElementById('root')).render(React.createElement(Boundary,null,React.createElement(Ready)));`;
  await fs.writeFile(path.join(project, '__moboui_entry.tsx'), entry);
  const dependencyRoot = path.dirname(require.resolve('react/package.json'));
  const nodeModules = path.dirname(dependencyRoot);
  await esbuild.build({
    absWorkingDir: project, entryPoints: ['__moboui_entry.tsx'], bundle: true, outfile: path.join(output, 'app.js'), platform: 'browser', format: 'iife', jsx: 'automatic', target: ['es2020'],
    alias: { 'react-native': 'react-native-web' }, nodePaths: [nodeModules], define: { 'process.env.NODE_ENV': '"development"', __DEV__: 'true' }, sourcemap: 'inline', logLevel: 'info',
    plugins: [{ name: 'restricted-project-imports', setup(build) { build.onResolve({ filter: /.*/ }, args => {
      if (args.kind === 'entry-point' || args.importer.startsWith(nodeModules)) return;
      const specifier = args.path;
      if (specifier.startsWith('.') && path.resolve(args.resolveDir, specifier).startsWith(`${project}${path.sep}`)) return;
      if (['react', 'react/jsx-runtime', 'react/jsx-dev-runtime', 'react-dom', 'react-dom/client', 'react-native', 'react-native-web'].includes(specifier)) return;
      return { errors: [{ text: `Unsupported module "${specifier}". This browser worker supports React and React Native Web. Native APIs require the optional Android host.` }] };
    }); } }],
  });
  await fs.writeFile(path.join(output, 'index.html'), '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MoboUI application preview</title><style>html,body,#root{height:100%;margin:0}body{font-family:system-ui}#root{display:flex;flex-direction:column}</style></head><body><div id="root"></div><script src="moboui-bridge.js"></script><script src="app.js"></script></body></html>');
}

module.exports = { buildProject };
if (require.main === module) (async () => {
  for (let attempt = 0; attempt < 120; attempt++) {
    const source = await fs.readFile('/input/project.json', 'utf8').catch(() => null);
    if (source) {
      const request = JSON.parse(source);
      await buildProject(request);
      console.log('\n' + request.completionMarker);
      setInterval(() => {}, 60000);
      return;
    }
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  throw new Error('Source delivery timed out.');
})().catch(error => { console.error(error.message); process.exitCode = 1; });
