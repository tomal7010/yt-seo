'use client';

import React from 'react';
import { Zap, Bookmark, Flame, ChevronRight, Play } from 'lucide-react';
import type { VideoItem } from '@/types';
import { formatNumber, getRelativeTime, getOutlierBadgeStyle } from '@/utils/formatters';

interface VideoCardProps {
  video: VideoItem;
  rank: number;
  isSaved: boolean;
  onToggleSave: (id: string, e: React.MouseEvent) => void;
  onSelect: (video: VideoItem) => void;
}

export const VideoCard: React.FC<VideoCardProps> = ({
  video,
  rank,
  isSaved,
  onToggleSave,
  onSelect,
}) => {
  return (
    <div
      onClick={() => onSelect(video)}
      className="group bg-white dark:bg-slate-900/75 hover:bg-slate-50 dark:hover:bg-slate-900 border border-slate-200/90 dark:border-slate-800/90 hover:border-cyan-500/50 dark:hover:border-cyan-500/50 rounded-2xl overflow-hidden transition-all duration-200 cursor-pointer flex flex-col justify-between shadow-sm hover:shadow-md dark:shadow-none"
    >
      <div>
        {/* Thumbnail Area */}
        <div className="relative aspect-video bg-slate-950 overflow-hidden">
          <img
            src={video.thumbnail}
            alt={video.title}
            onError={(e) => {
              const target = e.currentTarget;
              const ytId = video.youtubeVideoId || video.id;
              if (target.src.includes('maxresdefault.jpg')) {
                target.src = `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
              } else if (target.src.includes('hqdefault.jpg')) {
                target.src = `https://i.ytimg.com/vi/${ytId}/mqdefault.jpg`;
              }
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-black/20" />

          {/* Centered Play Button Overlay on Hover */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-[2px]">
            <div className="w-12 h-12 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow-xl shadow-red-600/40 group-hover:scale-110 transition-transform">
              <Play className="w-5 h-5 fill-white ml-0.5" />
            </div>
          </div>

          {/* Rank Badge */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-black/75 text-white border border-white/20 backdrop-blur-md">
              #{rank}
            </span>
            {/* Outlier Multiplier Pill */}
            <span
              className={`px-2.5 py-1 rounded-lg text-xs font-black backdrop-blur-md flex items-center gap-1 ${getOutlierBadgeStyle(
                video.outlierScore
              )}`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{video.outlierScore}x Outlier</span>
            </span>
          </div>

          {/* Bookmark & Duration */}
          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            <button
              onClick={(e) => onToggleSave(video.id, e)}
              className={`p-2 rounded-xl backdrop-blur-md transition-all cursor-pointer ${
                isSaved
                  ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/30'
                  : 'bg-black/60 hover:bg-black/80 text-white border border-white/20'
              }`}
              title={isSaved ? 'Remove from Saved' : 'Save for Idea'}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="absolute bottom-2.5 right-3 flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-black/80 text-white backdrop-blur-xs">
              {video.duration}
            </span>
          </div>
        </div>

        {/* Content Details */}
        <div className="p-4 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-2 leading-snug group-hover:text-cyan-700 dark:group-hover:text-cyan-300 transition-colors">
            {video.title}
          </h3>

          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[170px]">
              {video.channelName}
            </span>
            <span suppressHydrationWarning className="font-medium">{getRelativeTime(video.publishedAt)}</span>
          </div>

          {/* Metrics Matrix */}
          <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-200 dark:border-slate-800/80">
            <div className="bg-slate-50 dark:bg-slate-950/60 rounded-xl p-2 text-center border border-slate-200/60 dark:border-slate-800/50">
              <span className="text-[10px] text-slate-600 dark:text-slate-400 block font-medium">Total Views</span>
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100 font-mono">
                {formatNumber(video.views)}
              </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950/60 rounded-xl p-2 text-center border border-slate-200/60 dark:border-slate-800/50">
              <span className="text-[10px] text-amber-700 dark:text-amber-400 font-medium flex items-center justify-center gap-0.5">
                <Flame className="w-2.5 h-2.5 fill-amber-500 dark:fill-amber-400 text-amber-500 dark:text-amber-400" /> VPH
              </span>
              <span className="text-xs font-bold text-amber-700 dark:text-amber-300 font-mono">
                {formatNumber(video.vph)}/h
              </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950/60 rounded-xl p-2 text-center border border-slate-200/60 dark:border-slate-800/50">
              <span className="text-[10px] text-slate-600 dark:text-slate-400 block font-medium">Subs</span>
              <span className="text-xs font-bold text-slate-900 dark:text-slate-200 font-mono">
                {formatNumber(video.channelSubs)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Card Footer: Category tag & Action button */}
      <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950/40 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-[11px]">
        <span className="text-cyan-700 dark:text-cyan-400 font-bold">#{video.category}</span>
        <span className="text-slate-600 group-hover:text-cyan-700 dark:text-slate-400 dark:group-hover:text-cyan-400 flex items-center gap-0.5 font-semibold transition-colors">
          বিস্তারিত দেখুন <ChevronRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </div>
  );
};
