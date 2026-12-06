import type { Metadata } from 'next'
import { IconBrowser } from '@/components/local/IconBrowser'
export const metadata: Metadata = { title: 'Mobile Icon Browser | MOBOUI', description: 'Browse Lucide, Feather, Material Icons, and Ionicons with React Native and Flutter usage snippets.' }
export default function IconsPage() { return <IconBrowser/> }
