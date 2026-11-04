import type { VideoItem } from '../types/video';
import { fetchYouTubeVideosService, extractYouTubeVideoId, fetchRealVideoById } from './youtubeService';

export { extractYouTubeVideoId, fetchRealVideoById };

/**
 * Backward compatibility wrapper for fetchYouTubeVideos
 */
export const fetchYouTubeVideos = async (
  apiKey: string,
  searchTopic: string,
  regionCode: string = 'BD'
): Promise<VideoItem[]> => {
  const result = await fetchYouTubeVideosService({
    apiKey,
    searchTopic,
    regionCode,
  });
  return result.videos;
};
