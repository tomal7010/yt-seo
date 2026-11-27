import { NextRequest, NextResponse } from 'next/server';
import { resolveUserApiKey, ACCESS_DENIED_ERROR_MESSAGE } from '@/lib/apiAccess';
import { fetchYouTubeVideosService, fetchRealVideoById, extractYouTubeVideoId } from '@/services/youtubeService';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-session-proof, x-auth-token',
};

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  });
}

/**
 * GET /api/videos
 * Server-side YouTube Data API v3 proxy.
 * Resolves user's assigned YouTube API key dynamically from database.
 * Never leaks the raw API key to client browser!
 */
export async function GET(req: NextRequest) {
  try {
    const auth = await resolveUserApiKey('youtube', req);

    if (!auth.authorized || !auth.apiKey) {
      return NextResponse.json(
        {
          success: false,
          error: auth.error || ACCESS_DENIED_ERROR_MESSAGE,
          videos: [],
        },
        { status: auth.status || 403, headers: corsHeaders }
      );
    }

    const { searchParams } = new URL(req.url);
    const videoId = searchParams.get('id')?.trim();

    // 1. Single Video Breakdown Query
    if (videoId) {
      const singleId = extractYouTubeVideoId(videoId) || videoId;
      try {
        const video = await fetchRealVideoById(singleId, auth.apiKey);
        return NextResponse.json(
          {
            success: true,
            video,
          },
          { status: 200, headers: corsHeaders }
        );
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'ভিডিও লোড করতে সমস্যা হয়েছে।';
        return NextResponse.json(
          {
            success: false,
            error: msg,
          },
          { status: 500, headers: corsHeaders }
        );
      }
    }

    // 2. Video List / Radar Query
    const searchTopic = searchParams.get('searchTopic') || searchParams.get('q') || '';
    const regionCode = searchParams.get('regionCode') || searchParams.get('region') || 'BD';
    const maxResults = Math.min(parseInt(searchParams.get('maxResults') || '50', 10), 50);

    const result = await fetchYouTubeVideosService({
      apiKey: auth.apiKey,
      searchTopic,
      regionCode,
      maxResults,
    });

    let singleVideo = undefined;
    if (result.videos.length === 1 && extractYouTubeVideoId(searchTopic)) {
      singleVideo = result.videos[0];
    }

    return NextResponse.json(
      {
        success: true,
        videos: result.videos,
        isLiveApi: result.isLiveApi,
        message: result.message,
        singleVideo,
      },
      {
        status: 200,
        headers: {
          ...corsHeaders,
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('API Error in GET /api/videos:', error);
    return NextResponse.json(
      {
        success: false,
        error: message,
        videos: [],
      },
      { status: 500, headers: corsHeaders }
    );
  }
}
