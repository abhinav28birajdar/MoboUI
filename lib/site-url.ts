export function siteUrl() {
  const candidate = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  try { const url = new URL(candidate); return ['http:', 'https:'].includes(url.protocol) ? url.origin : 'http://localhost:3000' } catch { return 'http://localhost:3000' }
}
