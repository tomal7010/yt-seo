import type { VideoItem } from '@/types';

export const SAVED_VIDEOS_STORAGE_KEY = 'yt_saved_videos';
export const SAVED_VIDEOS_EVENT = 'yt-saved-videos-updated';

export interface SavedVideoItem {
  id: string;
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
}

/**
 * Normalizes any video object or partial video into a consistent SavedVideoItem schema.
 */
export function normalizeVideo(
  video: Partial<VideoItem> & { channelTitle?: string; url?: string }
): SavedVideoItem {
  const id = String(video.id || video.youtubeVideoId || '');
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
 * Reads all saved video objects from localStorage.
 */
export function getSavedVideos(userUid?: string): SavedVideoItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(SAVED_VIDEOS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed
          .filter(Boolean)
          .map((item) =>
            typeof item === 'string'
              ? normalizeVideo({ id: item, title: `YouTube Video (${item})` })
              : normalizeVideo(item)
          );
      }
    }

    // Fallback: Check legacy key if empty
    const legacyKey = userUid ? `vidiq_saved_${userUid}` : 'vidiq_saved_guest';
    const legacyRaw = localStorage.getItem(legacyKey);
    if (legacyRaw) {
      const parsed = JSON.parse(legacyRaw);
      if (Array.isArray(parsed)) {
        return parsed.filter(Boolean).map((item) =>
          typeof item === 'string'
            ? normalizeVideo({ id: item, title: `YouTube Video (${item})` })
            : normalizeVideo(item)
        );
      }
    }
  } catch (err) {
    console.error('Failed to read saved videos from localStorage:', err);
  }
  return [];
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
 * Saves or updates a video in localStorage and broadcasts the update event.
 */
export function saveVideoToStorage(
  video: Partial<VideoItem> & { channelTitle?: string; url?: string },
  userUid?: string
): SavedVideoItem[] {
  if (typeof window === 'undefined') return [];
  const current = getSavedVideos(userUid);
  const normalized = normalizeVideo(video);
  if (!normalized.id) return current;

  const filtered = current.filter((v) => v.id !== normalized.id);
  const updated = [normalized, ...filtered];

  try {
    localStorage.setItem(SAVED_VIDEOS_STORAGE_KEY, JSON.stringify(updated));

    // Also sync string IDs to legacy key for backwards compatibility
    const legacyKey = userUid ? `vidiq_saved_${userUid}` : 'vidiq_saved_guest';
    localStorage.setItem(legacyKey, JSON.stringify(updated.map((v) => v.id)));

    broadcastSavedVideosUpdated();
  } catch (err) {
    console.error('Failed to save video to localStorage:', err);
  }
  return updated;
}

/**
 * Removes a video by ID from localStorage and broadcasts the update event.
 */
export function removeVideoFromStorage(id: string, userUid?: string): SavedVideoItem[] {
  if (typeof window === 'undefined') return [];
  const current = getSavedVideos(userUid);
  const updated = current.filter((v) => v.id !== id);

  try {
    localStorage.setItem(SAVED_VIDEOS_STORAGE_KEY, JSON.stringify(updated));

    // Also sync string IDs to legacy key for backwards compatibility
    const legacyKey = userUid ? `vidiq_saved_${userUid}` : 'vidiq_saved_guest';
    localStorage.setItem(legacyKey, JSON.stringify(updated.map((v) => v.id)));

    broadcastSavedVideosUpdated();
  } catch (err) {
    console.error('Failed to remove video from localStorage:', err);
  }
  return updated;
}

/**
 * Clears all saved videos from localStorage and broadcasts the update event.
 */
export function clearAllSavedVideos(userUid?: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SAVED_VIDEOS_STORAGE_KEY, JSON.stringify([]));
    const legacyKey = userUid ? `vidiq_saved_${userUid}` : 'vidiq_saved_guest';
    localStorage.setItem(legacyKey, JSON.stringify([]));
    broadcastSavedVideosUpdated();
  } catch (err) {
    console.error('Failed to clear saved videos:', err);
  }
}

/**
 * Toggles a video between saved and unsaved in localStorage and broadcasts the update event.
 */
export function toggleVideoInStorage(
  video: Partial<VideoItem> & { channelTitle?: string; url?: string },
  userUid?: string
): { isSaved: boolean; list: SavedVideoItem[] } {
  const id = String(video.id || video.youtubeVideoId || '');
  if (!id) return { isSaved: false, list: getSavedVideos(userUid) };

  const isCurrentlySaved = isVideoSaved(id, userUid);
  if (isCurrentlySaved) {
    const list = removeVideoFromStorage(id, userUid);
    return { isSaved: false, list };
  } else {
    const list = saveVideoToStorage(video, userUid);
    return { isSaved: true, list };
  }
}
