import { ImageResponse } from 'next/og'
export const alt = 'MOBOUI — Build thoughtful mobile interfaces'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export default function Image() {
  return new ImageResponse(<div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 80, background: '#09090b', color: '#fafafa', fontFamily: 'sans-serif' }}><div style={{ display: 'flex', fontSize: 28, letterSpacing: 6 }}>MOBOUI</div><div style={{ display: 'flex', flexDirection: 'column', fontSize: 78, fontWeight: 700, letterSpacing: -4, lineHeight: 1.1 }}><span>Build thoughtful</span><span style={{ color: '#c026d3' }}>mobile interfaces.</span></div><div style={{ display: 'flex', fontSize: 26, color: '#a1a1aa' }}>Components · Screens · Themes · Live playground</div></div>, size)
}
