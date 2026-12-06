import type { Metadata } from 'next'
import { CommunityHub } from '@/components/local/Community'

export const metadata: Metadata = { title: 'Community | MOBOUI', description: 'Explore mobile UI patterns and local community demo posts.' }

export default function CommunityPage() {
  return <CommunityHub />
}
