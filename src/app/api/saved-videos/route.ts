import { NextRequest, NextResponse } from 'next/server';
import { getSavedVideosCollection } from '@/lib/mongodb';
import { authenticateServerRequest } from '@/lib/serverAuth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-session-proof, x-auth-token, x-user-uid',
    },
  });
}

/**
 * GET /api/saved-videos
 * Retrieves all saved videos for the authenticated user, ordered by createdAt DESC.
 */
export async function GET(req: NextRequest) {
  const auth = await authenticateServerRequest(req);
  if (!auth.authenticated || !auth.userId) {
    return NextResponse.json(
      {
        success: false,
        error: auth.error || 'Unauthorized: Valid token or session required',
      },
      { status: 401 }
    );
  }

  try {
    const collection = await getSavedVideosCollection();
    const docs = await collection
      .find({ userId: auth.userId })
      .sort({ createdAt: -1 })
      .toArray();

    const videos = docs.map((doc) => ({
      id: doc.videoId,
      videoId: doc.videoId,
      userId: doc.userId,
      title: doc.title,
      channelTitle: doc.channelTitle,
      channelName: doc.channelName || doc.channelTitle,
      thumbnail: doc.thumbnail,
      views: doc.views,
      vph: doc.vph,
      outlierScore: doc.outlierScore,
      publishedAt: doc.publishedAt,
      url: doc.url,
      duration: doc.duration || '0:00',
      likes: typeof doc.likes === 'number' ? doc.likes : 0,
      comments: typeof doc.comments === 'number' ? doc.comments : 0,
      category: doc.category || '',
      isShort: Boolean(doc.isShort),
      createdAt:
        typeof doc.createdAt === 'object' && doc.createdAt instanceof Date
          ? doc.createdAt.toISOString()
          : String(doc.createdAt || new Date().toISOString()),
    }));

    return NextResponse.json(
      {
        success: true,
        count: videos.length,
        videos,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Database error while fetching saved videos';
    console.error('[API /api/saved-videos GET] Error:', err);
    return NextResponse.json(
      {
        success: false,
        error: errorMsg,
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/saved-videos
 * Saves or updates a bookmarked video for the authenticated user (upsert / prevent duplicates).
 * Returns 201 Created with the saved record.
 */
export async function POST(req: NextRequest) {
  const auth = await authenticateServerRequest(req);
  if (!auth.authenticated || !auth.userId) {
    return NextResponse.json(
      {
        success: false,
        error: auth.error || 'Unauthorized: Valid token or session required',
      },
      { status: 401 }
    );
  }

  try {
    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON request payload' },
        { status: 400 }
      );
    }

    const videoId = String(body.videoId || body.id || body.youtubeVideoId || '').trim();
    if (!videoId) {
      return NextResponse.json(
        { success: false, error: 'videoId is required to save video' },
        { status: 400 }
      );
    }

    const title = String(body.title || 'Untitled Video');
    const channelTitle = String(body.channelTitle || body.channelName || 'YouTube Creator');
    const channelName = String(body.channelName || body.channelTitle || 'YouTube Creator');
    const thumbnail = String(
      body.thumbnail || (videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '')
    );
    const views = typeof body.views === 'number' ? body.views : Number(body.views) || 0;
    const vph = typeof body.vph === 'number' ? body.vph : Number(body.vph) || 0;
    const outlierScore =
      typeof body.outlierScore === 'number'
        ? body.outlierScore
        : Number(body.outlierScore) || 1;
    const publishedAt = String(body.publishedAt || new Date().toISOString());
    const url = String(
      body.url || (videoId ? `https://www.youtube.com/watch?v=${videoId}` : '')
    );
    const duration = String(body.duration || '0:00');
    const likes = typeof body.likes === 'number' ? body.likes : Number(body.likes) || 0;
    const comments = typeof body.comments === 'number' ? body.comments : Number(body.comments) || 0;
    const category = String(body.category || '');
    const isShort = Boolean(body.isShort);
    const now = new Date();

    const collection = await getSavedVideosCollection();

    // Upsert the record for (userId, videoId)
    await collection.updateOne(
      { userId: auth.userId, videoId },
      {
        $set: {
          title,
          channelTitle,
          channelName,
          thumbnail,
          views,
          vph,
          outlierScore,
          publishedAt,
          url,
          duration,
          likes,
          comments,
          category,
          isShort,
          updatedAt: now,
        },
        $setOnInsert: {
          userId: auth.userId,
          videoId,
          createdAt: now,
        },
      },
      { upsert: true }
    );

    const savedDoc = await collection.findOne({ userId: auth.userId, videoId });

    const savedRecord = {
      id: videoId,
      videoId,
      userId: auth.userId,
      title,
      channelTitle,
      channelName,
      thumbnail,
      views,
      vph,
      outlierScore,
      publishedAt,
      url,
      duration,
      likes,
      comments,
      category,
      isShort,
      createdAt:
        savedDoc?.createdAt && savedDoc.createdAt instanceof Date
          ? savedDoc.createdAt.toISOString()
          : String(savedDoc?.createdAt || now.toISOString()),
    };

    return NextResponse.json(
      {
        success: true,
        message: 'Video successfully saved to database',
        video: savedRecord,
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Database error while saving video';
    console.error('[API /api/saved-videos POST] Error:', err);
    return NextResponse.json(
      {
        success: false,
        error: errorMsg,
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/saved-videos
 * Removes a bookmarked video by videoId for the authenticated user, or clears all bookmarks.
 */
export async function DELETE(req: NextRequest) {
  const auth = await authenticateServerRequest(req);
  if (!auth.authenticated || !auth.userId) {
    return NextResponse.json(
      {
        success: false,
        error: auth.error || 'Unauthorized: Valid token or session required',
      },
      { status: 401 }
    );
  }

  try {
    const url = new URL(req.url);
    let videoId = url.searchParams.get('videoId')?.trim() || '';
    let action = url.searchParams.get('action')?.trim() || '';

    // Also check JSON body if not in query parameters
    if (!videoId && !action) {
      try {
        const body = await req.json();
        videoId = (body?.videoId || body?.id || '').toString().trim();
        action = (body?.action || '').toString().trim();
      } catch {
        // Query param was empty and body not present or not JSON
      }
    }

    const collection = await getSavedVideosCollection();

    // Clear all saved videos for user
    if (action === 'clear_all' || videoId === 'all') {
      const result = await collection.deleteMany({ userId: auth.userId });
      return NextResponse.json(
        {
          success: true,
          message: 'All saved videos successfully removed from database',
          deletedCount: result.deletedCount,
        },
        { status: 200 }
      );
    }

    if (!videoId) {
      return NextResponse.json(
        { success: false, error: 'videoId is required to delete saved video' },
        { status: 400 }
      );
    }

    const result = await collection.deleteOne({ userId: auth.userId, videoId });

    return NextResponse.json(
      {
        success: true,
        message: 'Video successfully removed from saved items',
        videoId,
        deletedCount: result.deletedCount,
      },
      { status: 200 }
    );
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Database error while deleting saved video';
    console.error('[API /api/saved-videos DELETE] Error:', err);
    return NextResponse.json(
      {
        success: false,
        error: errorMsg,
      },
      { status: 500 }
    );
  }
}
