'use client';

import React from 'react';
import type { VideoItem } from '@/types';
import { VideoCard } from './VideoCard';

interface VideoGridProps {
  videos: VideoItem[];
  savedVideos: string[];
  onToggleSave: (id: string, e: React.MouseEvent) => void;
  onSelectVideo: (video: VideoItem) => void;
}

export const VideoGrid: React.FC<VideoGridProps> = ({
  videos,
  savedVideos,
  onToggleSave,
  onSelectVideo,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
      {videos.map((video, index) => (
        <VideoCard
          key={video.id}
          video={video}
          rank={index + 1}
          isSaved={savedVideos.includes(video.id)}
          onToggleSave={onToggleSave}
          onSelect={onSelectVideo}
        />
      ))}
    </div>
  );
};
