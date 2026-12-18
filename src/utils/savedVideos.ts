import { apiUrl } from '@/lib/api';
import type { VideoItem } from '@/types';
import { getStoredSession } from '@/services/tokenAuth';

export const SAVED_VIDEOS_EVENT = 'yt-saved-videos-updated';

export interface SavedVideoItem {
  id: string;
  videoId?: string;
  userId?: string;
  title: string;
  channelTitle: string;
  channelName: string;
  thumbnail: string;
  views: number;
  vph: number;
  outlierScore: number;
  publishedAt: string;
  url: string;
  duration?: string;
  likes?: number;
  comments?: number;
  category?: string;
  isShort?: boolean;
  createdAt?: string;
}

// In-memory cache for ultra-fast, synchronous reads across components
let _cachedSavedVideos: SavedVideoItem[] = [];
let _hasInitialFetched = false;
let _activeFetchPromise: Promise<SavedVideoItem[]> | null = null;

/**
 * Normalizes any video object or partial video into a consistent SavedVideoItem schema.
 */
export function normalizeVideo(
  video: Partial<VideoItem> & { channelTitle?: string; url?: string; videoId?: string; createdAt?: string }
): SavedVideoItem {
  const id = String(video.id || video.videoId || video.youtubeVideoId || '');
  const title = String(video.title || 'Untitled Video');
  const channel = String(video.channelTitle || video.channelName || 'YouTube Creator');
  const thumbnail = String(
    video.thumbnail || (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : '')
  );
  const views = typeof video.views === 'number' ? video.views : Number(video.views) || 0;
  const vph = typeof video.vph === 'number' ? video.vph : Number(video.vph) || 0;
  const outlierScore =
    typeof video.outlierScore === 'number'
      ? video.outlierScore
      : Number(video.outlierScore) || 1;
  const publishedAt = video.publishedAt || new Date().toISOString();
  const url =
    video.url ||
    (id ? `https://www.youtube.com/watch?v=${video.youtubeVideoId || id}` : '');

  return {
    id,
    videoId: id,
    title,
    channelTitle: channel,
    channelName: channel,
    thumbnail,
    views,
    vph,
    outlierScore,
    publishedAt,
    url,
    duration: video.duration || '0:00',
    likes: typeof video.likes === 'number' ? video.likes : 0,
    comments: typeof video.comments === 'number' ? video.comments : 0,
    category: video.category || '',
    isShort: Boolean(video.isShort),
    createdAt: video.createdAt || new Date().toISOString(),
  };
}

/**
 * Broadcasts the custom sync event across all tabs and components in real time.
 */
export function broadcastSavedVideosUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(SAVED_VIDEOS_EVENT));
  }
}

/**
 * Helper to build authenticated headers for /api/saved-videos.
 */
function getAuthHeaders(userUid?: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  const session = getStoredSession();
  if (session?.sessionProof) {
    headers['Authorization'] = `Bearer ${session.sessionProof}`;
    headers['x-session-proof'] = session.sessionProof;
  } else if (session?.token) {
    headers['Authorization'] = `Bearer ${session.token}`;
    headers['x-auth-token'] = session.token;
  }

  const effectiveUid = userUid || session?.uid;
  if (effectiveUid) {
    headers['x-user-uid'] = effectiveUid;
  }

  return headers;
}

/**
 * Fetches all saved videos from the database via GET /api/saved-videos.
 * Caches the response in memory and triggers a broadcast sync.
 */
export async function fetchSavedVideos(
  forceRefresh = false,
  userUid?: string
): Promise<SavedVideoItem[]> {
  if (typeof window === 'undefined') return [];

  const session = getStoredSession();
  if (!session) {
    _cachedSavedVideos = [];
    _hasInitialFetched = false;
    return [];
  }

  // Return existing in-flight request if deduplication is needed
  if (_activeFetchPromise && !forceRefresh) {
    return _activeFetchPromise;
  }

  if (_hasInitialFetched && !forceRefresh) {
    return _cachedSavedVideos;
  }

  _activeFetchPromise = (async () => {
    try {
      const headers = getAuthHeaders(userUid);
      const res = await fetch(apiUrl('/api/saved-videos'), {
        method: 'GET',
        headers,
      });

      if (!res.ok) {
        // Unauthenticated or database error
        return _cachedSavedVideos;
      }

      const data = await res.json().catch(() => ({}));
      if (data && Array.isArray(data.videos)) {
        _cachedSavedVideos = data.videos.map((item: any) => normalizeVideo(item));
        _hasInitialFetched = true;
        broadcastSavedVideosUpdated();
      }
    } catch (err) {
      console.error('[fetchSavedVideos] Error querying database:', err);
    } finally {
      _activeFetchPromise = null;
    }
    return _cachedSavedVideos;
  })();

  return _activeFetchPromise;
}

/**
 * Synchronous getter returning currently cached saved videos.
 * Triggers background fetch on initial access.
 */
export function getSavedVideos(userUid?: string): SavedVideoItem[] {
  if (typeof window === 'undefined') return [];
  const session = getStoredSession();
  if (!session) {
    _cachedSavedVideos = [];
    _hasInitialFetched = false;
    return [];
  }
  if (!_hasInitialFetched && !_activeFetchPromise) {
    // Initiate background sync
    fetchSavedVideos(false, userUid || session.uid).catch(() => {});
  }
  return _cachedSavedVideos;
}

/**
 * Returns an array of saved video string IDs.
 */
export function getSavedVideoIds(userUid?: string): string[] {
  return getSavedVideos(userUid).map((v) => v.id);
}

/**
 * Checks if a specific video ID is currently saved.
 */
export function isVideoSaved(id: string, userUid?: string): boolean {
  if (!id) return false;
  return getSavedVideoIds(userUid).includes(id);
}

/**
 * Persists a video directly to the database via POST /api/saved-videos.
 * Applies optimistic state update and broadcasts immediately.
 */
export async function saveVideo(
  video: Partial<VideoItem> & { channelTitle?: string; url?: string },
  userUid?: string
): Promise<SavedVideoItem[]> {
  const normalized = normalizeVideo(video);
  if (!normalized.id) return _cachedSavedVideos;

  // Optimistic UI update
  const previousList = [..._cachedSavedVideos];
  const filtered = _cachedSavedVideos.filter((v) => v.id !== normalized.id);
  _cachedSavedVideos = [normalized, ...filtered];
  _hasInitialFetched = true;
  broadcastSavedVideosUpdated();

  try {
    const res = await fetch(apiUrl('/api/saved-videos'), {
      method: 'POST',
      headers: getAuthHeaders(userUid),
      body: JSON.stringify(normalized),
    });

    if (!res.ok) {
      console.error('[saveVideo] API returned error status:', res.status);
      _cachedSavedVideos = previousList;
      broadcastSavedVideosUpdated();
    } else {
      const data = await res.json().catch(() => ({}));
      if (data?.video) {
        const savedItem = normalizeVideo(data.video);
        _cachedSavedVideos = [savedItem, ..._cachedSavedVideos.filter((v) => v.id !== savedItem.id)];
        broadcastSavedVideosUpdated();
      }
    }
  } catch (err) {
    console.error('[saveVideo] Failed to save video to database:', err);
    _cachedSavedVideos = previousList;
    broadcastSavedVideosUpdated();
  }

  return _cachedSavedVideos;
}

/**
 * Deletes a video from the database via DELETE /api/saved-videos?videoId=...
 * Applies optimistic state update and broadcasts immediately.
 */
export async function removeVideo(
  id: string,
  userUid?: string
): Promise<SavedVideoItem[]> {
  if (!id) return _cachedSavedVideos;

  // Optimistic UI update
  const previousList = [..._cachedSavedVideos];
  _cachedSavedVideos = _cachedSavedVideos.filter((v) => v.id !== id);
  broadcastSavedVideosUpdated();

  try {
    const res = await fetch(
      apiUrl(`/api/saved-videos?videoId=${encodeURIComponent(id)}`),
      {
        method: 'DELETE',
        headers: getAuthHeaders(userUid),
      }
    );

    if (!res.ok) {
      console.error('[removeVideo] API returned error status:', res.status);
      _cachedSavedVideos = previousList;
      broadcastSavedVideosUpdated();
    }
  } catch (err) {
    console.error('[removeVideo] Failed to remove video from database:', err);
    _cachedSavedVideos = previousList;
    broadcastSavedVideosUpdated();
  }

  return _cachedSavedVideos;
}

/**
 * Clears all saved videos from the database via DELETE /api/saved-videos?action=clear_all.
 * Applies optimistic state update and broadcasts immediately.
 */
export async function clearAllSavedVideos(userUid?: string): Promise<void> {
  const previousList = [..._cachedSavedVideos];
  _cachedSavedVideos = [];
  broadcastSavedVideosUpdated();

  try {
    const res = await fetch(apiUrl('/api/saved-videos?action=clear_all'), {
      method: 'DELETE',
      headers: getAuthHeaders(userUid),
    });

    if (!res.ok) {
      console.error('[clearAllSavedVideos] API returned error status:', res.status);
      _cachedSavedVideos = previousList;
      broadcastSavedVideosUpdated();
    }
  } catch (err) {
    console.error('[clearAllSavedVideos] Failed to clear saved videos:', err);
    _cachedSavedVideos = previousList;
    broadcastSavedVideosUpdated();
  }
}

/**
 * Toggles a video between saved and unsaved, syncing with the database.
 */
export async function toggleSavedVideo(
  video: Partial<VideoItem> & { channelTitle?: string; url?: string },
  userUid?: string
): Promise<{ isSaved: boolean; list: SavedVideoItem[] }> {
  const id = String(video.id || video.youtubeVideoId || '');
  if (!id) return { isSaved: false, list: _cachedSavedVideos };

  const isCurrentlySaved = isVideoSaved(id, userUid);
  if (isCurrentlySaved) {
    const list = await removeVideo(id, userUid);
    return { isSaved: false, list };
  } else {
    const list = await saveVideo(video, userUid);
    return { isSaved: true, list };
  }
}

// Backward-compatible aliases for existing callers
export const saveVideoToStorage = saveVideo;
export const removeVideoFromStorage = removeVideo;
export const toggleVideoInStorage = toggleSavedVideo;
