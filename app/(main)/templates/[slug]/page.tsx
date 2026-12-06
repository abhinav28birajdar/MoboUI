import { PatternDetail } from '@/components/emulator/PatternGallery'
import { templates } from '@/data/templates'
import { notFound } from 'next/navigation'
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(!templates.some(item=>item.slug===slug))notFound();return <PatternDetail kind='templates' slug={slug}/>}