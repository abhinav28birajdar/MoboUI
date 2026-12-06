'use client'
import { useState } from 'react'
import Link from 'next/link'
import { screens } from '@/data/screens'
import { templates, templateScreens } from '@/data/templates'
import { screenCode, templateFiles } from '@/data/screen-code'
import { ScreenPreview } from './ScreenPreview'
import { DeviceEmulator, EmulatorButton } from './DeviceEmulator'
import { CodeBlock } from '@/components/ui/CodeBlock'
import { downloadProject } from '@/lib/playground/storage'
import type { PlaygroundFramework } from '@/lib/playground/types'
import { toast } from 'sonner'

export function PatternGallery({kind}:{kind:'screens'|'templates'}) {
 const [search,setSearch]=useState('')
 const items=kind==='screens'?screens:templates
 return <div className="mx-auto max-w-7xl px-5 py-16"><h1 className="text-4xl font-bold">{kind==='screens'?'Mobile screens':'Starter apps'}</h1><p className="mt-4 text-zinc-500">Explore interactive mobile patterns and editable framework source.</p><input aria-label="Search patterns" placeholder="Search patterns" value={search} onChange={e=>setSearch(e.target.value)} className="my-8 w-full rounded-xl border bg-transparent p-3"/><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{items.filter(item=>(item.name+' '+item.description).toLowerCase().includes(search.toLowerCase())).map(item=><Link href={`/${kind}/${item.slug}`} key={item.slug} className="rounded-2xl border p-6 hover:bg-zinc-100 dark:hover:bg-zinc-900"><h2 className="text-xl font-semibold">{item.name}</h2><p className="mt-3 text-sm leading-6 text-zinc-500">{item.description}</p><p className="mt-6 text-sm">Explore {kind==='screens'?'screen':'app'}</p></Link>)}</div></div>
}
export function PatternDetail({kind,slug}:{kind:'screens'|'templates';slug:string}) {
 const [framework,setFramework]=useState<PlaygroundFramework>('expo'),[active,setActive]=useState(0),[tab,setTab]=useState('preview'),[selectedFile,setSelectedFile]=useState('')
 const template=templates.find(item=>item.slug===slug)
 const sequence=kind==='templates'&&template?templateScreens(template):screens.filter(item=>item.slug===slug)
 const screen=sequence[active]||sequence[0]
 if(!screen)return null
 const name=kind==='templates'?template!.name:screen.name
 const entry=framework==='flutter'?'lib/main.dart':'App.tsx'
 const code=screenCode(screen)
 const files=kind==='templates'?templateFiles(template!,framework):{[entry]:framework==='flutter'?code.flutter:code.reactNative}
 const file=files[selectedFile]!==undefined?selectedFile:entry
 const draft={framework,exampleId:slug,activeFile:entry,files,updatedAt:Date.now()}
 const navigate=(direction:'next'|'back')=>setActive(value=>(value+(direction==='next'?1:sequence.length-1))%sequence.length)
 return <article className="mx-auto max-w-7xl px-5 py-12"><Link href={`/${kind}`} className="text-sm text-zinc-500">All {kind}</Link><h1 className="mt-4 text-4xl font-bold">{name}</h1><p className="my-4 text-zinc-500">{template?.description||screen.description}</p><div className="my-6 flex flex-wrap gap-3"><select aria-label="Code framework" value={framework} onChange={e=>setFramework(e.target.value as PlaygroundFramework)} className="rounded-lg border bg-[var(--card)] p-3">{['expo','react-native','flutter'].map(f=><option key={f}>{f}</option>)}</select><button className="rounded-lg bg-fuchsia-600 px-4 text-white" onClick={()=>{try{sessionStorage.setItem('moboui-playground-import',JSON.stringify(draft));window.location.href=`/playground/${framework}?import=1`}catch{toast.error('Browser storage unavailable')}}}>Open in Playground</button><button className="rounded-lg border px-4" onClick={()=>void downloadProject(draft).catch(()=>toast.error('Download failed'))}>Download ZIP</button></div>{sequence.length>1&&<nav aria-label="Screen flow" className="mb-6 flex flex-wrap gap-2">{sequence.map((s,i)=><button key={s.slug} onClick={()=>setActive(i)} aria-pressed={active===i} className={`rounded-lg border p-3 ${active===i?'text-fuchsia-600':''}`}>{template?.tabs[i]||s.name}</button>)}</nav>}<div className="flex gap-4 border-b pb-3">{['preview','code','props'].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>setTab(t)} className={tab===t?'text-fuchsia-600':''}>{t}</button>)}</div>{tab==='preview'?<DeviceEmulator title={name} code={files[file]}><ScreenPreview key={screen.slug} screen={screen} onNavigate={sequence.length>1?navigate:undefined}/></DeviceEmulator>:tab==='code'?<div className="my-5"><div className="flex flex-wrap justify-between gap-3"><select aria-label="Source file" value={file} onChange={e=>setSelectedFile(e.target.value)} className="rounded border bg-[var(--card)] p-3">{Object.keys(files).map(path=><option key={path}>{path}</option>)}</select><EmulatorButton title={name} code={files[file]}><ScreenPreview screen={screen}/></EmulatorButton></div><CodeBlock code={files[file]} language={framework==='flutter'?'dart':'tsx'}/></div>:<div className="py-8"><h2 className="font-semibold">Screen configuration</h2><p className="my-3 text-zinc-500">Edit headline, subtitle and items in the source. Navigation and form values use local component state.</p><CodeBlock code={JSON.stringify(screen,null,2)} language="json"/></div>}<h2 className="mt-8 font-semibold">Used components</h2><div className="my-4 flex flex-wrap gap-4">{screen.usedComponents.map(s=><Link key={s} href={`/components/${s}`} className="text-sm underline">{s}</Link>)}</div></article>
}
