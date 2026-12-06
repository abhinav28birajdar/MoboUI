import './build-browser-preview.mjs'
import { cp, mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
await mkdir(resolve(root,'public/monaco'),{recursive:true})
await cp(resolve(root,'node_modules/monaco-editor/min/vs'),resolve(root,'public/monaco/vs'),{recursive:true})
console.log('Local Monaco editor assets ready.')
