import type { Metadata, Viewport } from 'next';
export const metadata: Metadata = {
  title: 'THE LAST HOUSE • Prince Singh',
  description:
    'Win challenges. Make a promise. Face the jury of players you sent home. A social survival game by Prince Singh.',
  icons: { icon: '/favicon.svg' },
};
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#13090b',
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/art/show.webp" as="image" />
        <link rel="stylesheet" href="/game.css?v=8" />
      </head>
      <body style={{ background: '#12070b', margin: 0 }}>{children}</body>
    </html>
  );
}
