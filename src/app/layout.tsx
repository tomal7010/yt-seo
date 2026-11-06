import type { Metadata } from 'next';
import '../index.css';
import { AuthProvider } from '../context/AuthContext';

export const metadata: Metadata = {
  title: 'BBT SEO - YouTube Outlier & Viral Video Analytics Dashboard',
  description: 'AI-Powered YouTube Viral & Outlier Video Intelligence Platform for Content Creators',
  icons: {
    icon: '/favicon.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="bg-[#0B0F17] text-slate-100 min-h-screen antialiased selection:bg-amber-500/30 selection:text-amber-200" suppressHydrationWarning>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
