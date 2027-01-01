import '@fontsource-variable/bricolage-grotesque/wdth.css';
import '@fontsource-variable/figtree';
import '@fontsource/caveat/500.css';
import './globals.css';

export const metadata = { title: 'Our story', description: 'A private place for two', robots: { index: false }, appleWebApp: { capable: true, title: 'Our story' }, icons: { icon: '/icon-192.png', apple: '/icon-192.png' } };
export const viewport = { themeColor: '#1b1035' };

export default function Layout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
