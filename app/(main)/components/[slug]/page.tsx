import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { components } from '@/data/components'
import { categories } from '@/data/categories'
import { ComponentDetail } from '@/components/component-detail/ComponentDetail'
import { Catalog } from '@/components/component-library/Catalog'
import { Suspense } from 'react'
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const item = components.find(c => c.slug === slug)
  const category = categories.find(c => c.id === slug)
  return { title: `${item?.name ?? category?.name ?? 'Component'} — MOBOUI`, description: item?.description ?? `Explore ${category?.name ?? 'mobile'} components for Flutter, React Native and Expo.` }
}
export function generateStaticParams() { return [...components.map(c => ({ slug: c.slug })), ...categories.map(c => ({ slug: c.id }))] }
export default async function ComponentRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (categories.some(category => category.id === slug)) return <Suspense><Catalog initialCategory={slug} /></Suspense>
  const component = components.find(c => c.slug === slug)
  if (!component) notFound()
  return <ComponentDetail component={component} />
}
