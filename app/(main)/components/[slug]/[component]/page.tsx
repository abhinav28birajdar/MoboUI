import { notFound } from 'next/navigation'
import { components } from '@/data/components'
import { ComponentDetail } from '@/components/component-detail/ComponentDetail'
export function generateStaticParams(){return components.map(c=>({slug:c.category,component:c.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string;component:string}>}){const p=await params,c=components.find(c=>c.slug===p.component&&c.category===p.slug);return {title:`${c?.name||'Component'} — MOBOUI`,description:c?.description}}
export default async function Page({params}:{params:Promise<{slug:string;component:string}>}){const p=await params,c=components.find(c=>c.slug===p.component&&c.category===p.slug);if(!c)notFound();return <ComponentDetail component={c}/>}
