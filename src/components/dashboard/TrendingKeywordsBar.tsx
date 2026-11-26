'use client';

import React, { useState } from 'react';
import {
  Flame,
  TrendingUp,
  Sparkles,
  ExternalLink,
  Copy,
  Check,
  RefreshCw,
  Zap,
  Search,
  ArrowRight,
} from 'lucide-react';
import type {
  TrendingKeywordItem,
  TrendingKeywordRegionFilter,
  KeywordSeoMetrics,
} from '@/types';
import { KeywordSeoOverviewCard } from './KeywordSeoOverviewCard';

interface TrendingKeywordsBarProps {
  keywords: TrendingKeywordItem[];
  isLoading: boolean;
  activeRegion: TrendingKeywordRegionFilter;
  onRegionChange: (region: TrendingKeywordRegionFilter) => void;
  onSelectKeyword: (keyword: string) => void;
  onOpenModal: () => void;
  onRefresh?: () => void;
  searchedKeywordMetrics?: KeywordSeoMetrics | null;
  onAnalyzeKeyword?: (keyword: string) => void;
  onClearSearchedMetrics?: () => void;
  isAnalyzing?: boolean;
  relatedKeywords?: TrendingKeywordItem[];
}

export const TrendingKeywordsBar: React.FC<TrendingKeywordsBarProps> = ({
  keywords,
  isLoading,
  activeRegion,
  onRegionChange,
  onSelectKeyword,
  onOpenModal,
  onRefresh,
  searchedKeywordMetrics,
  onAnalyzeKeyword,
  onClearSearchedMetrics,
  isAnalyzing = false,
  relatedKeywords = [],
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [customInput, setCustomInput] = useState('');

  const handleCopy = (e: React.MouseEvent, item: TrendingKeywordItem) => {
    e.stopPropagation();
    const textToCopy = item.tags && item.tags.length > 0 ? item.tags.join(', ') : item.keyword;
    navigator.clipboard.writeText(textToCopy);
    setCopiedId(item.id);
    setTimeout(() => {
      setCopiedId(null);
    }, 2000);
  };

  const handleCustomSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!customInput.trim()) return;
    if (onAnalyzeKeyword) {
      onAnalyzeKeyword(customInput.trim());
    }
  };

  const getVelocityBadge = (velocity: TrendingKeywordItem['velocity']) => {
    switch (velocity) {
      case 'Breakout':
        return (
          <span className="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-rose-50 text-rose-800 border border-rose-200 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/25 flex items-center gap-0.5">
            <Zap className="w-2.5 h-2.5 fill-rose-500 text-rose-500" />
            Breakout
          </span>
        );
      case 'Hot':
        return (
          <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/25 flex items-center gap-0.5">
            <Flame className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
            Hot
          </span>
        );
      case 'Rising':
      default:
        return (
          <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-cyan-50 text-cyan-800 border border-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/25 flex items-center gap-0.5">
            <TrendingUp className="w-2.5 h-2.5 text-cyan-600 dark:text-cyan-400" />
            Rising
          </span>
        );
    }
  };

  const getCompetitionBadge = (comp: TrendingKeywordItem['competition']) => {
    switch (comp) {
      case 'Low':
        return (
          <span
            className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30 flex items-center gap-1"
            title="কম কম্পিটিশন: সহজে র‍্যাঙ্ক করা সম্ভব"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            সহজ র‍্যাঙ্ক
          </span>
        );
      case 'Medium':
        return (
          <span className="px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/25 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            মিডিয়াম
          </span>
        );
      case 'High':
      default:
        return (
          <span className="px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-500/15 dark:text-slate-300 dark:border-slate-500/25 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            হাই
          </span>
        );
    }
  };

  // Determine list of items to display: if relatedKeywords exists from search, show those; otherwise show trending list
  const activeList =
    relatedKeywords.length > 0
      ? relatedKeywords
      : activeRegion === 'ALL'
      ? keywords
      : keywords.filter((k) => k.region === activeRegion);

  return (
    <div className="bg-white dark:bg-slate-900/85 border border-slate-200 dark:border-slate-800/90 rounded-2xl p-3.5 sm:p-5 space-y-4 shadow-xl backdrop-blur-xl transition-colors duration-250">
      {/* 1. Custom Keyword Search Input Bar */}
      <form
        onSubmit={handleCustomSubmit}
        className="flex flex-col sm:flex-row gap-2.5 items-stretch"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-500" />
          <input
            type="text"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="যেকোনো কিওয়ার্ড লিখে লাইভ SEO ও ট্যাগ অ্যানালাইজ করুন (যেমন:Video Editing, Bangla Vlog, Free Fire)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs sm:text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/40 transition-all font-sans"
          />
        </div>

        <button
          type="submit"
          disabled={isAnalyzing || !customInput.trim()}
          className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-cyan-500/20 cursor-pointer disabled:opacity-50 shrink-0"
        >
          {isAnalyzing ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-slate-950" />
              <span>অ্যানালাইজ হচ্ছে...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 text-slate-950" />
              <span>কিওয়ার্ড অ্যানালাইজ করুন</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-950" />
            </>
          )}
        </button>
      </form>

      {/* 2. If Custom Keyword Overview Result is Present, Display Instant SEO Card */}
      {searchedKeywordMetrics && (
        <KeywordSeoOverviewCard
          metrics={searchedKeywordMetrics}
          onFilterVideos={onSelectKeyword}
          onClear={onClearSearchedMetrics}
        />
      )}

      {/* 3. Header Row: Title, Region Toggle, and Explorer Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        {/* Left: Flame Icon, Title & Live Indicator */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-linear-to-br from-amber-500/20 via-rose-500/20 to-cyan-500/20 border border-amber-500/30 flex items-center justify-center shrink-0 shadow-sm">
            <Flame className="w-4 h-4 text-amber-500 fill-amber-500 animate-bounce" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
                <span>
                  {searchedKeywordMetrics
                    ? 'সম্পর্কিত লাইভ ইউটিউব কিওয়ার্ডসমূহ'
                    : 'এখন ইউটিউবে ট্রেন্ডিং কিওয়ার্ড'}
                </span>
                <span className="text-[11px] font-normal text-slate-600 dark:text-slate-400 hidden md:inline">
                  (Live Trending Radar)
                </span>
              </h3>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                লাইভ সিগন্যাল
              </span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              যেকোনো কিওয়ার্ডে ক্লিক করে সাথে সাথে ভাইরাল ভিডিও ফিল্টার করুন অথবা ট্যাগ কপি করুন
            </p>
          </div>
        </div>

        {/* Right: Region Switcher & Explorer Modal Trigger */}
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {/* Region Tabs */}
          <div className="flex items-center rounded-xl bg-slate-200/70 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-0.5 text-xs">
            <button
              onClick={() => onRegionChange('ALL')}
              className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] transition-all cursor-pointer ${
                activeRegion === 'ALL'
                  ? 'bg-white text-slate-950 shadow-sm dark:bg-cyan-500 dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              সব (All)
            </button>
            <button
              onClick={() => onRegionChange('BD')}
              className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] transition-all cursor-pointer flex items-center gap-1 ${
                activeRegion === 'BD'
                  ? 'bg-white text-slate-950 shadow-sm dark:bg-cyan-500 dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <span>🇧🇩</span> BD
            </button>
            <button
              onClick={() => onRegionChange('GLOBAL')}
              className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] transition-all cursor-pointer flex items-center gap-1 ${
                activeRegion === 'GLOBAL'
                  ? 'bg-white text-slate-950 shadow-sm dark:bg-cyan-500 dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <span>🌍</span> Global
            </button>
          </div>

          {/* Refresh Button */}
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isLoading || isAnalyzing}
              title="নতুন ট্রেন্ডিং কিওয়ার্ড রিফ্রেশ করুন"
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-950 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isLoading || isAnalyzing ? 'animate-spin text-cyan-500' : ''}`}
              />
            </button>
          )}

          {/* Keyword Explorer Modal Button */}
          <button
            onClick={onOpenModal}
            className="w-full sm:w-auto min-h-[38px] px-3.5 py-1.5 rounded-xl bg-linear-to-r from-cyan-500 via-blue-500 to-indigo-600 hover:brightness-110 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm shadow-cyan-500/20 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-slate-950" />
            <span>সব কিওয়ার্ড দেখুন</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-950/20 text-[10px] font-mono">
              {activeList.length}
            </span>
            <ExternalLink className="w-3 h-3 text-slate-950" />
          </button>
        </div>
      </div>

      {/* 4. Horizontally Scrollable Trending Keywords Strip */}
      <div className="relative group">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1.5">
          {(isLoading || isAnalyzing) && activeList.length === 0 ? (
            // Skeleton loaders while fetching
            Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-9 w-48 rounded-xl bg-slate-100 dark:bg-slate-800/60 animate-pulse shrink-0 border border-slate-200/60 dark:border-slate-800"
              />
            ))
          ) : activeList.length === 0 ? (
            <div className="py-2 text-xs text-slate-600 dark:text-slate-400 italic">
              কোনো কিওয়ার্ড মেলেনি। অন্য কিওয়ার্ড লিখে সার্চ করুন।
            </div>
          ) : (
            activeList.slice(0, 24).map((item, idx) => (
              <div
                key={`${item.id}-${idx}`}
                onClick={() => onSelectKeyword(item.keyword)}
                className="group/pill shrink-0 flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-xl bg-slate-100/90 hover:bg-slate-200/80 dark:bg-slate-950/80 dark:hover:bg-slate-800/90 border border-slate-200 dark:border-slate-800 hover:border-cyan-500/50 dark:hover:border-cyan-500/50 transition-all cursor-pointer shadow-xs active:scale-98"
                title={`ক্লিক করে "${item.keyword}" দিয়ে ভিডিও ফিল্টার করুন`}
              >
                {/* Velocity Icon & Keyword */}
                <div className="flex items-center gap-1.5">
                  <span className="text-xs">
                    {item.region === 'BD' ? '🇧🇩' : '🌍'}
                  </span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover/pill:text-cyan-700 dark:group-hover/pill:text-cyan-400 transition-colors whitespace-nowrap">
                    {item.keyword}
                  </span>
                </div>

                {/* Growth Pill */}
                <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-cyan-50 text-cyan-800 border border-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-400 dark:border-cyan-500/20 font-mono">
                  {item.growth}
                </span>

                {/* Competition Pill */}
                {getCompetitionBadge(item.competition)}

                {/* Velocity Pill */}
                <div className="hidden sm:inline-flex">
                  {getVelocityBadge(item.velocity)}
                </div>

                {/* Hover Quick Copy Button */}
                <button
                  type="button"
                  onClick={(e) => handleCopy(e, item)}
                  title="ট্যাগ ক্লিপবোর্ডে কপি করুন"
                  className="p-1 rounded-lg text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer ml-0.5"
                >
                  {copiedId === item.id ? (
                    <Check className="w-3 h-3 text-emerald-500 stroke-3" />
                  ) : (
                    <Copy className="w-3 h-3 opacity-60 group-hover/pill:opacity-100" />
                  )}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
