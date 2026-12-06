import type { Metadata } from 'next'
import { ThemeStudio } from '@/components/local/ThemeStudio'
export const metadata: Metadata = { title: 'Theme Studio | MOBOUI', description: 'Create, preview and export themes for Flutter, Expo and React Native.' }
export default function ThemesPage() { return <ThemeStudio /> }
