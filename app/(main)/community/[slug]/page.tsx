import { CommunityDetail } from '@/components/local/Community'
export default async function CommunityPostPage({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return <CommunityDetail slug={slug} /> }
