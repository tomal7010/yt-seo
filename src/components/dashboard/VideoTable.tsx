'use client';

import React from 'react';
import { Flame } from 'lucide-react';
import type { VideoItem } from '@/types';
import { formatNumber, getRelativeTime, getOutlierBadgeStyle } from '@/utils/formatters';

interface VideoTableProps {
  videos: VideoItem[];
  onSelectVideo: (video: VideoItem) => void;
}

export const VideoTable: React.FC<VideoTableProps> = ({ videos, onSelectVideo }) => {
  return (
    <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs transition-colors duration-250">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/60">
              <th className="py-3.5 px-4">Video & Channel</th>
              <th className="py-3.5 px-4">Total Views</th>
              <th className="py-3.5 px-4">VPH (Velocity)</th>
              <th className="py-3.5 px-4">Outlier Score</th>
              <th className="py-3.5 px-4">Subs</th>
              <th className="py-3.5 px-4">Engagement</th>
              <th className="py-3.5 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800/70 text-sm">
            {videos.map((video, idx) => (
              <tr
                key={video.id}
                onClick={() => onSelectVideo(video)}
                className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
              >
                <td className="py-3 px-4 max-w-md">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-slate-400 dark:text-slate-500 w-5">
                      #{idx + 1}
                    </span>
                    <img
                      src={video.thumbnail}
                      alt=""
                      onError={(e) => {
                        const target = e.currentTarget;
                        const ytId = video.youtubeVideoId || video.id;
                        if (target.src.includes('maxresdefault.jpg')) {
                          target.src = `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
                        } else if (target.src.includes('hqdefault.jpg')) {
                          target.src = `https://i.ytimg.com/vi/${ytId}/mqdefault.jpg`;
                        }
                      }}
                      className="w-24 h-14 object-cover rounded-lg shrink-0 border border-slate-200 dark:border-slate-800"
                    />
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900 dark:text-slate-100 line-clamp-1 hover:text-cyan-600 dark:hover:text-cyan-400">
                        {video.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {video.channelName} • <span suppressHydrationWarning>{getRelativeTime(video.publishedAt)}</span>
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 font-mono font-semibold text-slate-900 dark:text-slate-200">
                  {formatNumber(video.views)}
                </td>
                <td className="py-3 px-4">
                  <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md">
                    <Flame className="w-3 h-3 fill-amber-500 dark:fill-amber-400 text-amber-500 dark:text-amber-400" />
                    {formatNumber(video.vph)}/h
                  </span>
                </td>
                <td className="py-3 px-4">
                  <span
                    className={`inline-block px-2.5 py-1 rounded-md text-xs font-bold ${getOutlierBadgeStyle(
                      video.outlierScore
                    )}`}
                  >
                    {video.outlierScore}x
                  </span>
                </td>
                <td className="py-3 px-4 font-mono text-xs text-slate-600 dark:text-slate-400">
                  {formatNumber(video.channelSubs)}
                </td>
                <td className="py-3 px-4 font-mono text-xs text-indigo-600 dark:text-indigo-400 font-semibold">
                  {video.engagementRate}%
                </td>
                <td className="py-3 px-4 text-right">
                  <button className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-all cursor-pointer">
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
