import type { MetadataRoute } from 'next'
export default function manifest(): MetadataRoute.Manifest {
  return { id: '/', name: 'MOBOUI — Mobile UI Library', short_name: 'MOBOUI', description: 'Explore mobile components, save ideas, and edit framework examples.', start_url: '/', scope: '/', display: 'standalone', background_color: '#09090b', theme_color: '#09090b', icons: [{ src: '/ICONAPP.png', sizes: 'any', type: 'image/png', purpose: 'any' }], shortcuts: [{ name: 'Components', url: '/components' }, { name: 'Playground', url: '/playground' }, { name: 'Dashboard', url: '/dashboard' }] }
}
