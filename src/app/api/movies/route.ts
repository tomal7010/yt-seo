import { NextRequest, NextResponse } from 'next/server';
import type { Filter } from 'mongodb';
import { getMoviesCollection, type MovieDocument } from '@/lib/mongodb';
import type { MovieItem } from '@/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  });
}

function extractStringParts(value: unknown, target: string[]): void {
  if (Array.isArray(value)) {
    value.forEach((item) => {
      if (typeof item === 'string') {
        item
          .split(',')
          .map((part) => part.trim())
          .filter(Boolean)
          .forEach((part) => target.push(part));
      }
    });
    return;
  }

  if (typeof value === 'string' && value.trim()) {
    value
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean)
      .forEach((part) => target.push(part));
  }
}

function normalizeStringArray(primary: unknown, fallback?: unknown): string[] {
  const rawList: string[] = [];
  extractStringParts(primary, rawList);

  if (rawList.length === 0 && fallback !== undefined) {
    extractStringParts(fallback, rawList);
  }

  const seen = new Set<string>();
  const unique: string[] = [];
  rawList.forEach((item) => {
    const key = item.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(item);
    }
  });

  return unique;
}

function mapMovieDocument(doc: MovieDocument): MovieItem {
  const categories = normalizeStringArray(doc.categories, doc.category);
  const languages = normalizeStringArray(doc.languages, doc.language);
  const genres = normalizeStringArray(doc.genres, doc.genre);

  return {
    id: doc.id ? String(doc.id).trim() : doc._id ? String(doc._id) : '',
    title: String(doc.title || '').trim(),
    posterUrl: String(doc.posterUrl || '').trim(),
    categories,
    category: categories.join(', '),
    languages,
    language: languages.join(', '),
    genres,
    genre: genres.join(', '),
    releaseYear:
      doc.releaseYear !== undefined && doc.releaseYear !== null
        ? String(doc.releaseYear).trim()
        : '',
    description: String(doc.description || '').trim(),
    embedUrl: String(doc.embedUrl || '').trim(),
    downloadUrl: String(doc.downloadUrl || '').trim(),
  };
}

/**
 * GET /api/movies
 * Queries active movies from `yt_seo.movies` sorted by `createdAt: -1`.
 * Supports optional `?q=` search across `title`, `categories`, `languages`, `genres`, and `releaseYear`.
 */
export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams.get('q')?.trim() || '';
    const collection = await getMoviesCollection();

    const filter: Filter<MovieDocument> = {
      isActive: { $ne: false },
    };

    if (q) {
      const escapedQuery = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escapedQuery, 'i');
      const orConditions: Filter<MovieDocument>[] = [
        { title: regex },
        { categories: regex },
        { category: regex },
        { languages: regex },
        { language: regex },
        { genres: regex },
        { genre: regex },
        { releaseYear: regex },
      ];

      if (/^\d+$/.test(q)) {
        orConditions.push({ releaseYear: Number(q) });
      }

      filter.$or = orConditions;
    }

    // Native MongoDB driver returns plain JavaScript objects directly (equivalent to .lean())
    const docs = await collection
      .find(filter, {
        projection: {
          _id: 1,
          id: 1,
          title: 1,
          posterUrl: 1,
          categories: 1,
          category: 1,
          languages: 1,
          language: 1,
          genres: 1,
          genre: 1,
          releaseYear: 1,
          description: 1,
          embedUrl: 1,
          downloadUrl: 1,
          createdAt: 1,
        },
      })
      .sort({ createdAt: -1 })
      .toArray();

    const movies: MovieItem[] = docs.map(mapMovieDocument);

    return NextResponse.json(
      { movies },
      {
        status: 200,
        headers: {
          ...corsHeaders,
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Failed to fetch movies from database';
    console.error('[API /api/movies GET] Error:', error);

    return NextResponse.json(
      {
        movies: [],
        error: message,
      },
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  }
}
