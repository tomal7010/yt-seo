import type { Metadata } from 'next';
import './globals.css';
import { ReduxProvider } from '@/store/ReduxProvider';
import { GoogleTranslateInit } from '@/components/layout/LanguageSwitcher';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'BBT SEO TOOL - Outlier & Viral Video Analytics Dashboard',
  description: 'Viral & Outlier Video Intelligence Platform for Content Creators',
  alternates: {
    canonical: './',
  },
  openGraph: {
    title: 'BBT SEO TOOL - Outlier & Viral Video Analytics Dashboard',
    description: 'Viral & Outlier Video Intelligence Platform for Content Creators',
    url: SITE_URL,
    siteName: 'BBT SEO TOOL',
    type: 'website',
    images: [
      {
        url: '/logo.svg?v=2',
        width: 512,
        height: 512,
        alt: 'BBT SEO TOOL Logo',
      },
    ],
  },
  twitter: {
    card: 'summary',
    title: 'BBT SEO TOOL - Outlier & Viral Video Analytics Dashboard',
    description: 'Viral & Outlier Video Intelligence Platform for Content Creators',
    images: ['/logo.svg?v=2'],
  },
icons: {
    icon: [
      { url: '/favicon.ico?v=3', sizes: 'any' },
      { url: '/logo.svg?v=3', type: 'image/svg+xml' },
    ],
    shortcut: '/favicon.ico?v=3',
    apple: '/logo.svg?v=3',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-pt-16" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('yt_seo_theme');if(t==='light'){document.documentElement.classList.remove('dark')}else{document.documentElement.classList.add('dark')}}catch(e){document.documentElement.classList.add('dark')}})();`,
          }}
        />
      </head>
      <body
        className="bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 min-h-screen antialiased selection:bg-cyan-500/30 selection:text-cyan-800 dark:selection:bg-amber-500/30 dark:selection:text-amber-200 overflow-x-hidden min-w-[320px]"
        suppressHydrationWarning
      >
        <ReduxProvider>
          <GoogleTranslateInit />
          {children}
        </ReduxProvider>
      </body>
    </html>
  );
}
