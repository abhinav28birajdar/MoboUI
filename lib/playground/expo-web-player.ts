export function expoWebPlayerUrl() {
  const url = process.env.NEXT_PUBLIC_EXPO_WEB_PLAYER_URL?.replace(/\/+$/, '')
  if (!url) return undefined
  const parsed = new URL(url)
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error('NEXT_PUBLIC_EXPO_WEB_PLAYER_URL must be an HTTPS base URL without credentials, a query, or a fragment.')
  }
  return url
}
