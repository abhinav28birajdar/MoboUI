import { notFound } from 'next/navigation'
import { PlaygroundStudio } from '@/components/playground/PlaygroundStudio'
import { AndroidWorkspace } from '@/components/playground/AndroidWorkspace'

export default async function Page({ params }: { params: Promise<{ framework: string }> }) {
  const { framework } = await params
  if (framework === 'apk') return <AndroidWorkspace />
  if (framework === 'android' || framework === 'kotlin') return <AndroidWorkspace project="kotlin" />
  if (framework === 'java' || framework === 'compose') return <AndroidWorkspace project={framework} />
  if (framework !== 'expo' && framework !== 'flutter' && framework !== 'react-native') notFound()
  return <PlaygroundStudio key={framework} initialFramework={framework} />
}
