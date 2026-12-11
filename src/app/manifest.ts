import type { MetadataRoute } from 'next'

/** Makes Ritme installable. The icons are drawn by /pwa-icon, so there are no image files to keep in step. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Personal Assistant',
    short_name: 'Ritme',
    description: 'Asisten pribadi untuk memahami aktivitas dan pemulihan olahraga.',
    lang: 'id',
    start_url: '/workspace',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#f3f4f1',
    theme_color: '#191e1b',
    icons: [
      { src: '/pwa-icon?size=192', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/pwa-icon?size=512', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/pwa-icon?size=512&maskable=1', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
