import { build } from 'esbuild'

await build({
  entryPoints: ['scripts/browser-preview.jsx'],
  bundle: true, platform: 'browser', format: 'iife', minify: true,
  define: { 'process.env.NODE_ENV': '"production"' },
  outfile: 'public/browser-preview/runtime.js',
  legalComments: 'eof',
})
