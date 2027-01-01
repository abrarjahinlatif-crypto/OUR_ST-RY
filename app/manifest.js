export default function manifest() {
  return { name: 'Our story', short_name: 'Our story', start_url: '/', display: 'standalone', background_color: '#1b1035', theme_color: '#1b1035',
    icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }] };
}
