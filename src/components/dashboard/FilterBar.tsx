'use client';

import React from 'react';
import {
  Search,
  X,
  RefreshCw,
  Sparkles,
  Clock,
  Flame,
  TrendingUp,
  Users,
  Smartphone,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Radio,
  Globe,
} from 'lucide-react';
import type {
  TimeframeFilter,
  MaxSubsFilter,
  VideoTypeFilter,
  SortByFilter,
  ViewMode,
  QuickTopic,
} from '@/types';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  isLiveMode: boolean;
  isLoadingLive: boolean;
  onLiveSearch: () => void;
  radarTopicQuery?: string;
  onRadarTopicQueryChange?: (val: string) => void;
  regionCode?: string;
  onRegionCodeChange?: (val: string) => void;
  onScanRadar?: () => void;
  selectedTopic: string;
  onSelectTopic: (val: string) => void;
  quickTopics: QuickTopic[];
  timeframe: TimeframeFilter;
  onTimeframeChange: (val: TimeframeFilter) => void;
  minVph: number;
  onMinVphChange: (val: number) => void;
  minOutlier: number;
  onMinOutlierChange: (val: number) => void;
  maxSubs: MaxSubsFilter;
  onMaxSubsChange: (val: MaxSubsFilter) => void;
  videoType: VideoTypeFilter;
  onVideoTypeChange: (val: VideoTypeFilter) => void;
  sortBy: SortByFilter;
  onSortByChange: (val: SortByFilter) => void;
  filteredCount: number;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  viewMode: ViewMode;
  onViewModeChange: (val: ViewMode) => void;
  onAnalyzeKeyword?: (val: string) => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  searchQuery,
  onSearchChange,
  isLiveMode,
  isLoadingLive,
  onLiveSearch,
  radarTopicQuery = '',
  onRadarTopicQueryChange,
  regionCode = 'BD',
  onRegionCodeChange,
  onScanRadar,
  selectedTopic,
  onSelectTopic,
  quickTopics,
  timeframe,
  onTimeframeChange,
  minVph,
  onMinVphChange,
  minOutlier,
  onMinOutlierChange,
  maxSubs,
  onMaxSubsChange,
  videoType,
  onVideoTypeChange,
  sortBy,
  onSortByChange,
  filteredCount,
  hasActiveFilters,
  onResetFilters,
  viewMode,
  onViewModeChange,
  onAnalyzeKeyword,
}) => {
  return (
    <div className="bg-white dark:bg-slate-900/85 border border-slate-200 dark:border-slate-800/90 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl backdrop-blur-xl transition-colors duration-250">
      {/* 0. Live Radar Topic & Region Code Control Bar */}
      <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              📡 ভাইরাল ভিডিও রাডার কন্ট্রোল
            </span>
          </div>
          <span className="text-[11px] text-slate-600 dark:text-slate-400 hidden sm:inline">
            টপিক ও দেশ ফিল্টারে সরাসরি অফিশিয়াল ইউটিউব থেকে লাইভ ভিডিও ফেচ করুন
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
          {/* Topic / Keyword Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600 dark:text-slate-400" />
            <input
              type="text"
              value={radarTopicQuery}
              onChange={(e) => onRadarTopicQueryChange?.(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (onScanRadar) {
                    onScanRadar();
                  } else {
                    onLiveSearch();
                  }
                }
              }}
              placeholder="টপিক / কিওয়ার্ড সার্চ (ঐচ্ছিক) — যেমন: Bangla Tech, AI বা ফাঁকা রাখুন"
              className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          {/* Region Code Dropdown & Scan Button */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="relative">
              <Globe className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-600 dark:text-slate-400 pointer-events-none" />
              <select
                value={regionCode}
                onChange={(e) => onRegionCodeChange?.(e.target.value)}
                className="pl-8 pr-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:border-cyan-500 cursor-pointer"
                title="রিজিয়ন কোড (Country Code)"
              >
                <option value="BD">🇧🇩 BD - বাংলাদেশ</option>
                <option value="US">🇺🇸 US - United States</option>
                <option value="IN">🇮🇳 IN - India</option>
                <option value="GB">🇬🇧 GB - UK</option>
                <option value="ALL">🌍 GLOBAL - বিশ্বব্যাপী</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                if (onScanRadar) {
                  onScanRadar();
                } else {
                  onLiveSearch();
                }
              }}
              disabled={isLoadingLive}
              className="px-4 py-2.5 rounded-xl bg-linear-to-r from-cyan-600 to-blue-600 hover:brightness-110 text-white font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-cyan-500/20 cursor-pointer disabled:opacity-50 shrink-0"
            >
              {isLoadingLive ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                  <span>স্ক্যান হচ্ছে...</span>
                </>
              ) : (
                <>
                  <Radio className="w-3.5 h-3.5 text-white" />
                  <span>রাডার স্ক্যান করুন</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 1. Search Bar & Primary Actions */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600 dark:text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && searchQuery.trim()) {
                onLiveSearch();
                if (onAnalyzeKeyword) {
                  onAnalyzeKeyword(searchQuery.trim());
                }
              }
            }}
            placeholder="ভিডিও টাইটেল, ট্যাগ, চ্যানেল অথবা যেকোনো YouTube Video URL পেস্ট করুন..."
            className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs sm:text-sm focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all font-sans"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white p-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Live Search Trigger button */}
        <button
          onClick={() => {
            onLiveSearch();
            if (onAnalyzeKeyword && searchQuery.trim()) {
              onAnalyzeKeyword(searchQuery.trim());
            }
          }}
          disabled={isLoadingLive}
          className="px-4 py-2.5 rounded-xl bg-linear-to-r from-cyan-600 to-blue-600 text-white dark:from-cyan-500 dark:to-blue-600 dark:text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-cyan-500/20 cursor-pointer disabled:opacity-50 shrink-0 hover:brightness-105"
        >
          {isLoadingLive ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-white dark:text-slate-950" />
              <span>সার্চ হচ্ছে...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 text-white dark:text-slate-950" />
              <span>{isLiveMode ? 'Live Search' : 'Quick Search'}</span>
            </>
          )}
        </button>

        {/* Quick Keyword SEO Audit Button */}
        {onAnalyzeKeyword && searchQuery.trim() && (
          <button
            type="button"
            onClick={() => onAnalyzeKeyword(searchQuery.trim())}
            className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0"
            title="এই কিওয়ার্ডের SEO স্কোর ও ট্যাগ অ্যানালাইজ করুন"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            <span className="hidden sm:inline">কিওয়ার্ড</span>
            <span>SEO অডিট</span>
          </button>
        )}

        {/* View Mode Toggle: Grid vs Table */}
        <div className="flex items-center rounded-xl bg-slate-200/70 dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800 shrink-0">
          <button
            onClick={() => onViewModeChange('GRID')}
            className={`p-1.5 rounded-lg transition-all cursor-pointer ${
              viewMode === 'GRID'
                ? 'bg-white text-slate-950 shadow-sm dark:bg-slate-800 dark:text-cyan-400 font-bold'
                : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
            }`}
            title="Grid View"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => onViewModeChange('TABLE')}
            className={`p-1.5 rounded-lg transition-all cursor-pointer ${
              viewMode === 'TABLE'
                ? 'bg-white text-slate-950 shadow-sm dark:bg-slate-800 dark:text-cyan-400 font-bold'
                : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
            }`}
            title="Table View"
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Quick Topic Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-cyan-600 dark:text-cyan-400" /> টপিক:
        </span>
        {quickTopics.map((topic) => (
          <button
            key={topic.value}
            onClick={() => onSelectTopic(topic.value)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
              selectedTopic === topic.value
                ? 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950 border-cyan-600 dark:border-cyan-400 shadow-sm font-bold'
                : 'bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-950 border-slate-200/90 shadow-xs dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700 dark:hover:text-white'
            }`}
          >
            {topic.label}
          </button>
        ))}
      </div>

      {/* 3. Deep Filters Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-2 border-t border-slate-200 dark:border-slate-800/80 text-xs">
        {/* Timeframe Filter */}
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
            <Clock className="w-3 h-3 text-slate-600 dark:text-slate-400" /> সময়সীমা
          </label>
          <select
            value={timeframe}
            onChange={(e) => onTimeframeChange(e.target.value as TimeframeFilter)}
            className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-cyan-500 cursor-pointer shadow-xs"
          >
            <option value="ALL">সব সময় (All Time)</option>
            <option value="24H">গত ২৪ ঘণ্টা</option>
            <option value="7D">গত ৭ দিন</option>
            <option value="30D">গত ৩০ দিন</option>
          </select>
        </div>

        {/* Min Outlier Multiplier Filter */}
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> আউটলায়ার স্কোর
          </label>
          <select
            value={minOutlier}
            onChange={(e) => onMinOutlierChange(Number(e.target.value))}
            className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-cyan-500 cursor-pointer shadow-xs"
          >
            <option value={1}>যেকোনো স্কোর (1x+)</option>
            <option value={3}>৩ গুণ ভাইরাল (3x+)</option>
            <option value={5}>৫ গুণ ভাইরাল (5x+)</option>
            <option value={10}>১০ গুণ মেগা ভাইরাল (10x+)</option>
            <option value={20}>২০ গুণ সুপার আউটলায়ার (20x+)</option>
          </select>
        </div>

        {/* Min VPH (Velocity) Filter */}
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
            <Flame className="w-3 h-3 text-amber-500 dark:text-amber-400" /> সর্বনিম্ন VPH গতি
          </label>
          <select
            value={minVph}
            onChange={(e) => onMinVphChange(Number(e.target.value))}
            className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-cyan-500 cursor-pointer shadow-xs"
          >
            <option value={0}>যেকোনো স্পিড (0+)</option>
            <option value={200}>200+ VPH</option>
            <option value={500}>500+ VPH</option>
            <option value={1000}>1,000+ VPH (Fast)</option>
            <option value={2500}>2,500+ VPH (Viral)</option>
            <option value={5000}>5,000+ VPH (Rocket)</option>
          </select>
        </div>

        {/* Channel Subscriber Size Filter */}
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
            <Users className="w-3 h-3 text-cyan-600 dark:text-cyan-400" /> চ্যানেল সাইজ
          </label>
          <select
            value={maxSubs}
            onChange={(e) => onMaxSubsChange(e.target.value as MaxSubsFilter)}
            className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-cyan-500 cursor-pointer shadow-xs"
          >
            <option value="ALL">সব চ্যানেল (All Subs)</option>
            <option value="UNDER_10K">ছোট চ্যানেল (&lt; 10K Subs)</option>
            <option value="UNDER_50K">মিডিয়াম চ্যানেল (&lt; 50K Subs)</option>
            <option value="UNDER_100K">&lt; 100K Subs</option>
          </select>
        </div>

        {/* Video Type (Shorts vs Long Form) */}
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
            <Smartphone className="w-3 h-3 text-pink-500 dark:text-pink-400" /> ভিডিও ফরম্যাট
          </label>
          <select
            value={videoType}
            onChange={(e) => onVideoTypeChange(e.target.value as VideoTypeFilter)}
            className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-cyan-500 cursor-pointer shadow-xs"
          >
            <option value="ALL">সব ভিডিও (All Formats)</option>
            <option value="LONG">লং ভিডিও (Standard)</option>
            <option value="SHORTS">শর্টস ভিডিও (Shorts)</option>
          </select>
        </div>

        {/* Sort By Filter */}
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
            <SlidersHorizontal className="w-3 h-3 text-indigo-600 dark:text-indigo-400" /> সাজান (Sort By)
          </label>
          <select
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value as SortByFilter)}
            className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-cyan-500 cursor-pointer shadow-xs"
          >
            <option value="VIEWS">সর্বোচ্চ ভিউ (Views)</option>
            <option value="VPH">সর্বোচ্চ VPH স্পিড</option>
            <option value="OUTLIER">সবচেয়ে বড় আউটলায়ার (Outlier Score)</option>
            <option value="ENGAGEMENT">টপ এনগেজমেন্ট (Likes/Comments)</option>
            <option value="RECENT">নতুন আপলোড (Recently Published)</option>
          </select>
        </div>
      </div>

      {/* 4. Active Filters Status & Reset Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800/80 text-xs">
        <span className="text-slate-600 dark:text-slate-400">
          দেখানো হচ্ছে: <strong className="text-slate-900 dark:text-white font-mono">{filteredCount.toLocaleString()}</strong> টি ভাইরাল ভিডিও
        </span>
        {hasActiveFilters && (
          <button
            onClick={onResetFilters}
            className="text-xs text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300 font-medium flex items-center gap-1 cursor-pointer transition-colors"
          >
            <X className="w-3.5 h-3.5" /> ফিল্টার রিসেট করুন
          </button>
        )}
      </div>
    </div>
  );
};
