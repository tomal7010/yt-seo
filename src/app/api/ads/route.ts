import { NextResponse } from 'next/server';
import { getAdsCollection, type AdDocument } from '@/lib/mongodb';
import type { AdItem, AdType } from '@/types';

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

function normalizePlacements(value: unknown): string[] {
  const rawList: string[] = [];

  if (Array.isArray(value)) {
    value.forEach((item) => {
      if (typeof item === 'string') {
        item
          .split(',')
          .map((part) => part.trim())
          .filter(Boolean)
          .forEach((part) => rawList.push(part));
      }
    });
  } else if (typeof value === 'string' && value.trim()) {
    value
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean)
      .forEach((part) => rawList.push(part));
  }

  return Array.from(new Set(rawList));
}

function normalizeAdType(value: unknown): AdType {
  return String(value || '').trim().toLowerCase() === 'script' ? 'script' : 'banner';
}

function mapAdDocument(doc: AdDocument): AdItem {
  return {
    id: doc.id ? String(doc.id).trim() : doc._id ? String(doc._id) : '',
    title: String(doc.title || '').trim(),
    adType: normalizeAdType(doc.adType),
    placements: normalizePlacements(doc.placements),
    adCode: typeof doc.adCode === 'string' ? doc.adCode : '',
    imageUrl: String(doc.imageUrl || '').trim(),
    targetUrl: String(doc.targetUrl || '').trim(),
  };
}

/**
 * GET /api/ads
 * Publicly accessible endpoint returning active ads from `yt_seo.ads` sorted by `createdAt: -1`.
 */
export async function GET() {
  try {
    const collection = await getAdsCollection();

    const docs = await collection
      .find(
        { isActive: true },
        {
          projection: {
            _id: 1,
            id: 1,
            title: 1,
            adType: 1,
            placements: 1,
            adCode: 1,
            imageUrl: 1,
            targetUrl: 1,
            createdAt: 1,
          },
        }
      )
      .sort({ createdAt: -1 })
      .toArray();

    const ads: AdItem[] = docs.map(mapAdDocument);

    return NextResponse.json(
      { ads },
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
      error instanceof Error ? error.message : 'Failed to fetch ads from database';
    console.error('[API /api/ads GET] Error:', error);

    return NextResponse.json(
      {
        ads: [],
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
