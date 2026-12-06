import { Suspense } from 'react'
import { Catalog } from '@/components/component-library/Catalog'
export const metadata={title:'Component library ? MOBOUI',description:'Interactive mobile UI patterns for Expo, React Native and Flutter.'}
export default function Page(){return <Suspense fallback={<p className="p-12">Loading component library?</p>}><Catalog/></Suspense>}
