export function headingId(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-')
}
export function articleHeadings(source: string) {
  return [...source.matchAll(/^## (.+)$/gm)].map(match => ({ title: match[1], id: headingId(match[1]) }))
}
