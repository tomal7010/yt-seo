'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Bookmark,
  X,
  Search,
  ExternalLink,
  Trash2,
  Flame,
  Zap,
  Clock,
  Eye,
  Layers,
  Loader2,
} from 'lucide-react';
import {
  getSavedVideos,
  fetchSavedVideos,
  removeVideoFromStorage,
  clearAllSavedVideos,
  SAVED_VIDEOS_EVENT,
  type SavedVideoItem,
} from '@/utils/savedVideos';
import { formatNumber, getRelativeTime, getOutlierBadgeStyle } from '@/utils/formatters';
import { useAppSelector } from '@/store/hooks';

export interface SavedModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectVideo?: (video: SavedVideoItem) => void;
}

export const SavedModal: React.FC<SavedModalProps> = ({
  isOpen,
  onClose,
  onSelectVideo,
}) => {
  const user = useAppSelector((state) => state.auth.user);
  const [videos, setVideos] = useState<SavedVideoItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [confirmClear, setConfirmClear] = useState<boolean>(false);

  // Sync saved videos directly from Database on open, and when broadcast events fire
  useEffect(() => {
    if (!isOpen) return;

    const currentCached = getSavedVideos(user?.uid);
    setVideos(currentCached);

    if (currentCached.length === 0) {
      setIsLoading(true);
    }

    // Refresh from database
    fetchSavedVideos(true, user?.uid)
      .then((items) => {
        setVideos(items);
      })
      .catch((err) => {
        console.error('Failed to fetch saved videos from database:', err);
      })
      .finally(() => {
        setIsLoading(false);
      });

    const syncVideos = () => {
      setVideos(getSavedVideos(user?.uid));
    };

    window.addEventListener(SAVED_VIDEOS_EVENT, syncVideos);

    return () => {
      window.removeEventListener(SAVED_VIDEOS_EVENT, syncVideos);
    };
  }, [isOpen, user?.uid]);

  // Lock body scroll and handle ESC key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  // Filter saved videos by search query
  const filteredVideos = useMemo(() => {
    if (!searchQuery.trim()) return videos;
    const q = searchQuery.toLowerCase().trim();
    return videos.filter(
      (v) =>
        v.title.toLowerCase().includes(q) ||
        (v.channelTitle && v.channelTitle.toLowerCase().includes(q)) ||
        (v.channelName && v.channelName.toLowerCase().includes(q))
    );
  }, [videos, searchQuery]);

  if (!isOpen) return null;

  const handleRemove = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await removeVideoFromStorage(id, user?.uid);
  };

  const handleClearAll = async () => {
    await clearAllSavedVideos(user?.uid);
    setConfirmClear(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="saved-videos-title"
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-3xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden transition-all text-slate-900 dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ========================================================= */}
        {/* 1. Modal Header Bar                                       */}
        {/* ========================================================= */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800/90 flex items-center justify-between gap-3 bg-slate-50/60 dark:bg-slate-900/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-linear-to-br from-amber-500 to-orange-500 flex items-center justify-center text-white shadow-md shadow-amber-500/25 shrink-0">
              <Bookmark className="w-5 h-5 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3
                  id="saved-videos-title"
                  className="text-base sm:text-lg font-black text-slate-950 dark:text-white tracking-tight"
                >
                  সংরক্ষিত ভিডিওসমূহ (Saved Videos)
                </h3>
                <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                  {videos.length}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 hidden sm:block">
                ভাইরাল ভিডিও রাডার ও ড্যাশবোর্ড থেকে বুকমার্ক করা সমস্ত ভিডিও
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {videos.length > 0 && !confirmClear && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="px-2.5 py-1.5 rounded-xl border border-rose-200 dark:border-rose-900/50 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                title="সবগুলো ডিলিট করুন"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">সব মুছুন</span>
              </button>
            )}

            {confirmClear && (
              <div className="flex items-center gap-1.5 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 px-2 py-1 rounded-xl">
                <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300">
                  নিশ্চিত?
                </span>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="px-2 py-0.5 rounded-lg bg-rose-600 text-white text-[11px] font-bold hover:bg-rose-700 cursor-pointer"
                >
                  হ্যাঁ
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2 py-0.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-bold hover:bg-slate-300 cursor-pointer"
                >
                  না
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-white hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 2. Search Toolbar (when videos exist)                     */}
        {/* ========================================================= */}
        {videos.length > 0 && (
          <div className="p-3 sm:px-5 sm:py-3 border-b border-slate-200 dark:border-slate-800/80 bg-slate-50/30 dark:bg-slate-900/30 shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600 dark:text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="সংরক্ষিত ভিডিও খুঁজুন (টাইটেল বা চ্যানেল)..."
                className="w-full pl-10 pr-9 py-2 rounded-xl text-xs bg-white dark:bg-slate-900/90 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* 3. Modal Body: Video Cards List                          */}
        {/* ========================================================= */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-3.5 overscroll-contain">
          {isLoading && videos.length === 0 ? (
            <div className="py-14 sm:py-20 text-center space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-cyan-500/10 dark:bg-cyan-500/15 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center mx-auto">
                <Loader2 className="w-8 h-8 animate-spin" />
              </div>
              <div className="max-w-md mx-auto space-y-1.5 px-4">
                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  সংরক্ষিত ভিডিও লোড হচ্ছে...
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  ডেটাবেজ থেকে আপনার বুকমার্ক করা ভিডিও ডেটা সিঙ্ক করা হচ্ছে
                </p>
              </div>
            </div>
          ) : videos.length === 0 ? (
            <div className="py-14 sm:py-20 text-center space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
                <Bookmark className="w-8 h-8" />
              </div>
              <div className="max-w-md mx-auto space-y-1.5 px-4">
                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  এখনো কোনো ভিডিও সেভ করা হয়নি
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  ভাইরাল ভিডিও রাডার বা ড্যাশবোর্ড থেকে ভিডিও কার্ডের ওপরের{' '}
                  <span className="font-semibold text-amber-600 dark:text-amber-400">
                    বুকমার্ক আইকন
                  </span>{' '}
                  ক্লিক করে পছন্দের ভিডিওগুলো এখানে সংরক্ষণ করুন।
                </p>
              </div>
            </div>
          ) : filteredVideos.length === 0 ? (
            <div className="py-12 text-center text-slate-600 dark:text-slate-400">
              <p className="text-sm font-semibold">&ldquo;{searchQuery}&rdquo; দিয়ে কোনো ভিডিও পাওয়া যায়নি</p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-2 text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer"
              >
                ফিল্টার রিসেট করুন
              </button>
            </div>
          ) : (
            filteredVideos.map((video) => {
              const outlierStyle = getOutlierBadgeStyle(video.outlierScore);
              return (
                <div
                  key={video.id}
                  className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#0E1526] p-3.5 sm:p-4 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row gap-3.5 sm:gap-4 items-start justify-between group"
                >
                  {/* Left: Thumbnail with Duration Badge */}
                  <div className="w-full sm:w-44 md:w-48 aspect-video shrink-0 rounded-xl overflow-hidden relative bg-slate-900">
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {video.duration && (
                      <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-black/80 text-white backdrop-blur-xs">
                        {video.duration}
                      </span>
                    )}
                    {video.outlierScore >= 5 && (
                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500 text-slate-950 shadow-xs flex items-center gap-0.5">
                        <Zap className="w-2.5 h-2.5 fill-current" />
                        {video.outlierScore}x
                      </span>
                    )}
                  </div>

                  {/* Middle: Video Information & Metrics */}
                  <div className="flex-1 min-w-0 space-y-2 w-full">
                    <div>
                      <h4
                        onClick={() => onSelectVideo?.(video)}
                        className="text-sm font-bold text-slate-950 dark:text-white leading-snug line-clamp-2 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors cursor-pointer"
                        title={video.title}
                      >
                        {video.title}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 truncate">
                        {video.channelTitle || video.channelName}
                      </p>
                    </div>

                    {/* Metrics Row */}
                    <div className="flex items-center gap-2 flex-wrap text-xs">
                      {/* Views */}
                      <span className="inline-flex items-center gap-1 font-mono font-bold text-slate-700 dark:text-slate-300">
                        <Eye className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
                        {formatNumber(video.views)}
                      </span>

                      {/* VPH */}
                      <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
                        <Flame className="w-3 h-3 fill-current" />
                        {formatNumber(video.vph)}/hr
                      </span>

                      {/* Outlier Badge */}
                      <span
                        className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md font-bold text-[10px] border ${outlierStyle}`}
                      >
                        <Zap className="w-2.5 h-2.5" />
                        {video.outlierScore}x Outlier
                      </span>

                      {/* Time */}
                      {video.publishedAt && (
                        <span className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {getRelativeTime(video.publishedAt)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right / Bottom: Action Buttons */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 w-full sm:w-auto shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                    <a
                      href={video.url || `https://www.youtube.com/watch?v=${video.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 sm:flex-initial px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-slate-200 dark:border-slate-700/80 min-h-[38px] sm:min-h-0"
                      title="ইউটিউবে ভিডিও দেখুন"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                      <span>ভিডিও দেখুন ↗</span>
                    </a>

                    <button
                      type="button"
                      onClick={(e) => handleRemove(video.id, e)}
                      className="px-3 py-1.5 rounded-xl border border-rose-200 hover:bg-rose-50 text-rose-600 dark:border-rose-900/50 dark:hover:bg-rose-950/40 dark:text-rose-400 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer min-h-[38px] sm:min-h-0"
                      title="সংরক্ষণ থেকে মুছুন"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span className="sm:hidden">মুছে ফেলুন</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* ========================================================= */}
        {/* 4. Modal Footer                                           */}
        {/* ========================================================= */}
        <div className="p-3.5 sm:p-4 border-t border-slate-200 dark:border-slate-800/90 bg-slate-50/60 dark:bg-slate-900/60 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 shrink-0">
          <div className="flex items-center gap-1.5 font-medium">
            <Layers className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            <span>মোট {videos.length}টি বুকমার্ক</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-white font-bold transition-all cursor-pointer"
          >
            বন্ধ করুন (Close)
          </button>
        </div>
      </div>
    </div>
  );
};
