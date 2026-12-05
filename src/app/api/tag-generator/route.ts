import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  });
}

async function fetchPublicYouTubeSuggestions(query: string): Promise<string[]> {
  try {
    const endpoint = `https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&q=${encodeURIComponent(
      query
    )}`;
    const response = await fetch(endpoint, {
      signal: AbortSignal.timeout(3000),
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      },
    });

    if (!response.ok) return [];
    const data = (await response.json()) as [string, string[]];
    if (Array.isArray(data) && Array.isArray(data[1])) {
      return data[1].map((item) => item.trim()).filter(Boolean).slice(0, 12);
    }
    return [];
  } catch {
    return [];
  }
}

function buildPublicTags(
  topic: string,
  suggestions: string[],
  includeYear: boolean,
  includeIntent: boolean
): string[] {
  const clean = topic.trim();
  if (!clean) return [];

  const tags = new Set<string>([clean]);
  suggestions.forEach((item) => tags.add(item));

  if (includeYear) {
    tags.add(`${clean} 2026`);
  }

  if (includeIntent) {
    tags.add(`${clean} Tutorial`);
    tags.add(`${clean} Guide`);
    tags.add(`${clean} Tips and Tricks`);
    tags.add(`How to ${clean}`);
    tags.add(`Best ${clean}`);
    tags.add(`${clean} Step by Step`);
    tags.add(`${clean} for Beginners`);
  }

  tags.add(`${clean} Viral`);
  tags.add(`YouTube SEO ${clean}`);
  tags.add('YouTube Trending');

  return Array.from(tags).slice(0, 22);
}

/**
 * GET /api/tag-generator
 * Publicly accessible tag generator endpoint for both guests and authenticated users.
 */
export async function GET(req: NextRequest) {
  const topic = (
    req.nextUrl.searchParams.get('q') ||
    req.nextUrl.searchParams.get('topic') ||
    ''
  ).trim();

  if (!topic) {
    return NextResponse.json(
      {
        success: true,
        tags: [],
        commaSeparated: '',
      },
      { status: 200, headers: corsHeaders }
    );
  }

  const includeYear = req.nextUrl.searchParams.get('includeYear') !== 'false';
  const includeIntent = req.nextUrl.searchParams.get('includeIntent') !== 'false';

  const suggestions = await fetchPublicYouTubeSuggestions(topic);
  const tags = buildPublicTags(topic, suggestions, includeYear, includeIntent);

  return NextResponse.json(
    {
      success: true,
      topic,
      tags,
      commaSeparated: tags.join(', '),
    },
    {
      status: 200,
      headers: {
        ...corsHeaders,
        'Cache-Control': 'no-store, max-age=0',
      },
    }
  );
}
