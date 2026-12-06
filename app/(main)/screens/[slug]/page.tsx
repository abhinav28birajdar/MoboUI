import { PatternDetail } from '@/components/emulator/PatternGallery'
import { screens } from '@/data/screens'
import { notFound } from 'next/navigation'
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(!screens.some(item=>item.slug===slug))notFound();return <PatternDetail kind='screens' slug={slug}/>}