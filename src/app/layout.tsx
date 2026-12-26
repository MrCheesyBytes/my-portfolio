import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/mona-sans/wdth.css';
import './globals.css';

const title = 'Danindu Bataduwage, cyber security student';
const description =
  'Applied cyber security student at the University of South Wales. Step inside a 3D model of my pfSense lab and change its firewall rules.';

// Cloudflare Pages sets CF_PAGES_URL. Set NEXT_PUBLIC_SITE_URL to use a custom domain.
const site = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.CF_PAGES_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title,
  description,
  openGraph: { title, description, type: 'website', images: ['/share.jpg'] },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#dce3e8' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>{children}</body>
    </html>
  );
}
