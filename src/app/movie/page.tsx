import type { JSX } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getMovieHubUrl } from '@/lib/movieHub';

export const dynamic = 'force-dynamic';

interface MovieRedirectPageProps {
  searchParams: Promise<{ movie?: string | string[] }>;
}

/**
 * Redirects legacy `/movie` and `/movie?movie=<id>` links to the standalone Movie Hub app.
 */
export default async function MovieRedirectPage({
  searchParams,
}: MovieRedirectPageProps): Promise<JSX.Element> {
  const params = await searchParams;
  const rawMovie = Array.isArray(params.movie) ? params.movie[0] : params.movie;
  const targetUrl = getMovieHubUrl(rawMovie);

  if (targetUrl) {
    redirect(targetUrl);
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-[#0B0F17] px-4 text-slate-900 dark:text-slate-100">
      <div className="max-w-md w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-6 text-center space-y-4 shadow-sm">
        <h1 className="text-lg font-bold">Movie Hub Unavailable</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          The external Movie Hub URL is not configured. Please set{' '}
          <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
            NEXT_PUBLIC_MOVIE_HUB_URL
          </code>{' '}
          in your environment variables.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-semibold bg-cyan-600 hover:bg-cyan-700 text-white dark:bg-cyan-500 dark:hover:bg-cyan-400 dark:text-slate-950 transition-colors"
        >
          Back to Dashboard
        </Link>
      </div>
    </main>
  );
}
