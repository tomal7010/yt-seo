'use client';

import React, { useState } from 'react';
import {
  BarChart3,
  X,
  Flame,
  Check,
  Copy,
  ExternalLink,
  Sparkles,
  Play,
  Image as ImageIcon,
} from 'lucide-react';
import type { VideoItem } from '@/types';
import { formatNumber, getOutlierBadgeStyle } from '@/utils/formatters';
import { VphChart } from './VphChart';

interface VideoModalProps {
  video: VideoItem;
  onClose: () => void;
}

export const VideoModal: React.FC<VideoModalProps> = ({ video, onClose }) => {
  const [copiedText, setCopiedText] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(''), 2000);
  };

  const isYouTubeId = /^[a-zA-Z0-9_-]{11}$/.test(video.id);
  const realVideoId = video.youtubeVideoId || (isYouTubeId ? video.id : '0YzK-eU8ow0');
  const hasPlayableId = Boolean(video.youtubeVideoId || isYouTubeId);
  const watchUrl = hasPlayableId
    ? `https://www.youtube.com/watch?v=${realVideoId}`
    : `https://www.youtube.com/results?search_query=${encodeURIComponent(video.title)}`;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex justify-end"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 h-full overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6 shadow-2xl transition-colors duration-250 text-slate-900 dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-3 sm:gap-4 border-b border-slate-200 dark:border-slate-800 pb-3 sm:pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400 flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4" /> BBT Deep Video Breakdown
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-1 leading-snug">
              {video.title}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              চ্যানেল: <strong className="text-slate-800 dark:text-slate-200">{video.channelName}</strong>
            </p>
          </div>
          <button
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Thumbnail & Video Player Area */}
        <div className="space-y-3">
          <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950">
            {isPlaying && hasPlayableId ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${realVideoId}?autoplay=1`}
                title={video.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="w-full h-full border-0"
              />
            ) : (
              <>
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (target.src.includes('maxresdefault.jpg')) {
                      target.src = `https://i.ytimg.com/vi/${realVideoId}/hqdefault.jpg`;
                    }
                  }}
                  className="w-full h-full object-cover"
                />
                {/* Play Button Overlay */}
                <button
                  onClick={() => setIsPlaying(true)}
                  className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-red-600/90 hover:bg-red-600 text-white flex items-center justify-center shadow-2xl shadow-red-600/50 hover:scale-110 transition-transform cursor-pointer"
                  title="Play YouTube Video"
                >
                  <Play className="w-7 h-7 fill-white ml-1" />
                </button>
              </>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3 text-xs">
            <a
              href={watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-h-[40px] py-2 px-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-600 dark:text-red-300 font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <ExternalLink className="w-4 h-4" /> YouTube এ সরাসরি দেখুন
            </a>

            <a
              href={video.thumbnail}
              target="_blank"
              rel="noopener noreferrer"
              download={`${video.id}-thumbnail.jpg`}
              className="min-h-[40px] py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <ImageIcon className="w-4 h-4 text-cyan-600 dark:text-cyan-400" /> থাম্বনেইল
            </a>
          </div>
        </div>

        {/* Core Stats Overview Matrix */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/60 p-3 rounded-xl text-center">
            <span className="text-[11px] text-slate-600 dark:text-slate-400 font-medium block">Total Views</span>
            <span className="text-base font-bold text-slate-900 dark:text-white font-mono mt-0.5 block">
              {formatNumber(video.views)}
            </span>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/60 p-3 rounded-xl text-center">
            <span className="text-[11px] text-amber-700 dark:text-amber-400 font-medium flex items-center justify-center gap-1">
              <Flame className="w-3 h-3 fill-amber-500 dark:fill-amber-400 text-amber-500 dark:text-amber-400" /> VPH Speed
            </span>
            <span className="text-base font-bold text-amber-700 dark:text-amber-300 font-mono mt-0.5 block">
              {formatNumber(video.vph)}/h
            </span>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/60 p-3 rounded-xl text-center">
            <span className="text-[11px] text-slate-600 dark:text-slate-400 font-medium block">Outlier Multiplier</span>
            <span
              className={`text-base font-black font-mono mt-0.5 block ${getOutlierBadgeStyle(
                video.outlierScore
              )} bg-transparent! p-0!`}
            >
              {video.outlierScore}x
            </span>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/60 p-3 rounded-xl text-center">
            <span className="text-[11px] text-slate-600 dark:text-slate-400 font-medium block">Engagement</span>
            <span className="text-base font-bold text-indigo-700 dark:text-indigo-400 font-mono mt-0.5 block">
              {video.engagementRate}%
            </span>
          </div>
        </div>

        {/* VPH Velocity Trend Chart */}
        <VphChart vphHistory={video.vphHistory} currentVph={video.vph} />

        {/* Channel Outlier Comparison Formula Box */}
        <div className="bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-800 dark:text-slate-300">
            চ্যানেল বনাম ভিডিও পারফরম্যান্স
          </h4>
          <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1.5 leading-relaxed">
            <div className="flex justify-between">
              <span>চ্যানেল সাবস্ক্রাইবার:</span>
              <span className="text-slate-900 dark:text-white font-mono font-medium">
                {formatNumber(video.channelSubs)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>চ্যানেলের গড় ভিউ (Average Views):</span>
              <span className="text-slate-900 dark:text-white font-mono font-medium">
                ~{formatNumber(video.channelAvgViews)}
              </span>
            </div>
            <div className="flex justify-between pt-1 border-t border-slate-200 dark:border-slate-800">
              <span className="text-emerald-700 dark:text-emerald-400 font-bold">আউটলায়ার রেশিও:</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-mono font-bold">
                {video.outlierScore}x বেশি ভিউ
              </span>
            </div>
          </div>
        </div>

        {/* SEO Tags Extractor */}
        <div className="bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> রিয়েল SEO ট্যাগ ({video.tags.length})
            </h4>
            <button
              onClick={() => handleCopy(video.tags.join(', '), 'all_tags')}
              className="text-xs px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 flex items-center gap-1 cursor-pointer transition-colors"
            >
              {copiedText === 'all_tags' ? (
                <>
                  <Check className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />
                  <span className="text-emerald-600 dark:text-emerald-400">কপি হয়েছে!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>সব ট্যাগ কপি</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {video.tags.map((tag, idx) => (
              <span
                key={idx}
                onClick={() => handleCopy(tag, `tag_${idx}`)}
                className="px-2.5 py-1 rounded-lg text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-300 hover:border-cyan-500/40 hover:text-cyan-700 dark:hover:text-cyan-300 cursor-pointer transition-colors flex items-center gap-1 font-medium"
                title="ক্লিক করে ট্যাগ কপি করুন"
              >
                <span>#{tag}</span>
                {copiedText === `tag_${idx}` && (
                  <Check className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
                )}
              </span>
            ))}
          </div>
        </div>

        {/* Viral Title Copying Assistant */}
        <div className="bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-300">
              টাইটেল টেমপ্লেট
            </h4>
            <button
              onClick={() => handleCopy(video.title, 'title')}
              className="text-xs px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center gap-1 cursor-pointer"
            >
              {copiedText === 'title' ? (
                <Check className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
              <span>{copiedText === 'title' ? 'কপি হয়েছে' : 'টাইটেল কপি'}</span>
            </button>
          </div>
          <p className="text-xs text-slate-800 dark:text-slate-300 font-mono bg-white dark:bg-slate-950 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800/80 leading-relaxed">
            {video.title}
          </p>
        </div>
      </div>
    </div>
  );
};

// Backward-compatible alias
export const VideoDetailModal = VideoModal;
