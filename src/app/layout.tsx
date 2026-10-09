import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Manrope } from 'next/font/google';
import type { ReactNode } from 'react';
import { site } from '../config/site';
import './globals.css';

// Шрифты подключаются через next/font: файлы хранятся у нас, без лишних запросов в браузере.
const serif = Cormorant_Garamond({
  subsets: ['cyrillic', 'latin'],
  weight: ['400', '500', '600'],
  variable: '--font-serif',
  display: 'swap',
});

const sans = Manrope({
  subsets: ['cyrillic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.seo.title,
    template: '%s — Proestetic',
  },
  description: site.seo.description,
  keywords: site.seo.keywords,
  applicationName: site.name,
  authors: [{ name: site.name }],
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: 'website',
    locale: site.locale,
    url: '/',
    siteName: site.name,
    title: site.seo.title,
    description: site.seo.description,
    images: [
      {
        url: '/images/og.jpg',
        width: 1200,
        height: 630,
        alt: 'Студия массажа лица и тела Proestetic в Тюмени',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: site.seo.title,
    description: site.seo.description,
    images: ['/images/og.jpg'],
  },
  other: {
    'geo.region': 'RU-TYU',
    'geo.placename': 'Тюмень',
    'geo.position': `${site.contacts.coords.lat};${site.contacts.coords.lon}`,
    ICBM: `${site.contacts.coords.lat}, ${site.contacts.coords.lon}`,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#FBF7F1',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={site.lang} className={`${serif.variable} ${sans.variable}`}>
      <body className="pb-24 md:pb-0">{children}</body>
    </html>
  );
}
