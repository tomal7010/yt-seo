'use client';

import React, { useState, useMemo } from 'react';
import {
  X,
  Flame,
  Search,
  Copy,
  Check,
  TrendingUp,
  Sparkles,
  Zap,
  Filter,
  CheckSquare,
  Square,
  RefreshCw,
  SlidersHorizontal,
  Hash,
  ArrowRight,
} from 'lucide-react';
import type {
  TrendingKeywordItem,
  TrendingKeywordRegionFilter,
  KeywordSeoMetrics,
} from '@/types';
import { KeywordSeoOverviewCard } from './KeywordSeoOverviewCard';

interface TrendingKeywordsModalProps {
  isOpen: boolean;
  onClose: () => void;
  keywords: TrendingKeywordItem[];
  isLoading: boolean;
  activeRegion: TrendingKeywordRegionFilter;
  onRegionChange: (region: TrendingKeywordRegionFilter) => void;
  onSelectKeyword: (keyword: string) => void;
  onRefresh?: () => void;
  searchedKeywordMetrics?: KeywordSeoMetrics | null;
  onAnalyzeKeyword?: (keyword: string) => void;
  onClearSearchedMetrics?: () => void;
  isAnalyzing?: boolean;
  relatedKeywords?: TrendingKeywordItem[];
}

const CATEGORIES = [
  'All',
  'Tech & AI',
  'Gaming',
  'Vlog & Lifestyle',
  'News & Current Affairs',
  'Entertainment',
  'Education',
  'Shorts',
];

export const TrendingKeywordsModal: React.FC<TrendingKeywordsModalProps> = ({
  isOpen,
  onClose,
  keywords,
  isLoading,
  activeRegion,
  onRegionChange,
  onSelectKeyword,
  onRefresh,
  searchedKeywordMetrics,
  onAnalyzeKeyword,
  onClearSearchedMetrics,
  isAnalyzing = false,
  relatedKeywords = [],
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [onlyLowCompetition, setOnlyLowCompetition] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [copiedBatch, setCopiedBatch] = useState<string | null>(null);
  const [copiedSingleId, setCopiedSingleId] = useState<string | null>(null);

  // The base items to filter: use relatedKeywords if available from custom search, else trending keywords
  const sourceKeywords = useMemo(() => {
    return relatedKeywords.length > 0 ? relatedKeywords : keywords;
  }, [relatedKeywords, keywords]);

  // Filter keywords
  const filteredKeywords = useMemo(() => {
    const list = sourceKeywords.filter((item) => {
      // Region filter
      if (activeRegion !== 'ALL' && item.region !== activeRegion) {
        return false;
      }
      // Category filter
      if (
        selectedCategory !== 'All' &&
        !item.category.toLowerCase().includes(selectedCategory.toLowerCase())
      ) {
        return false;
      }
      // Low competition only
      if (onlyLowCompetition && item.competition !== 'Low') {
        return false;
      }
      // Search text filter
      if (searchInput.trim()) {
        const q = searchInput.toLowerCase().trim();
        const matchTitle = item.keyword.toLowerCase().includes(q);
        const matchCat = item.category.toLowerCase().includes(q);
        const matchTag = item.tags?.some((t) => t.toLowerCase().includes(q));
        if (!matchTitle && !matchCat && !matchTag) return false;
      }
      return true;
    });

    // Deduplicate by normalized lowercase keyword and item.id
    const seen = new Set<string>();
    const deduplicated: TrendingKeywordItem[] = [];
    for (const item of list) {
      const normalizedKey = item.keyword.trim().toLowerCase();
      if (!seen.has(normalizedKey) && !seen.has(item.id)) {
        seen.add(normalizedKey);
        seen.add(item.id);
        deduplicated.push(item);
      }
    }
    return deduplicated;
  }, [sourceKeywords, activeRegion, selectedCategory, onlyLowCompetition, searchInput]);

  // Handle multi-select toggle
  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === filteredKeywords.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredKeywords.map((k) => k.id));
    }
  };

  // Copy selected as comma-separated tags
  const handleCopySelectedAsTags = () => {
    const selectedItems = filteredKeywords.filter((k) =>
      selectedIds.includes(k.id)
    );
    if (selectedItems.length === 0) return;

    const tagsList: string[] = [];
    selectedItems.forEach((item) => {
      if (item.tags && item.tags.length > 0) {
        tagsList.push(...item.tags);
      } else {
        tagsList.push(item.keyword);
      }
    });

    const uniqueTags = Array.from(new Set(tagsList));
    navigator.clipboard.writeText(uniqueTags.join(', '));
    setCopiedBatch('tags');
    setTimeout(() => setCopiedBatch(null), 2500);
  };

  // Copy selected as hashtags
  const handleCopySelectedAsHashtags = () => {
    const selectedItems = filteredKeywords.filter((k) =>
      selectedIds.includes(k.id)
    );
    if (selectedItems.length === 0) return;

    const hashtags = selectedItems.map((item) => {
      const clean = item.keyword.replace(/\s+/g, '');
      return clean.startsWith('#') ? clean : `#${clean}`;
    });

    navigator.clipboard.writeText(hashtags.join(' '));
    setCopiedBatch('hashtags');
    setTimeout(() => setCopiedBatch(null), 2500);
  };

  // Single copy handler
  const handleCopySingle = (item: TrendingKeywordItem) => {
    const text = item.tags && item.tags.length > 0 ? item.tags.join(', ') : item.keyword;
    navigator.clipboard.writeText(text);
    setCopiedSingleId(item.id);
    setTimeout(() => setCopiedSingleId(null), 2000);
  };

  // Apply keyword to dashboard filter & close modal
  const handleApplyFilter = (keyword: string) => {
    onSelectKeyword(keyword);
    onClose();
  };

  const handleTriggerAnalyze = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchInput.trim() || !onAnalyzeKeyword) return;
    onAnalyzeKeyword(searchInput.trim());
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="max-w-5xl w-[95vw] sm:w-full max-h-[92vh] bg-white dark:bg-[#0c1017] border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden transition-all duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 1. Modal Header */}
        <div className="p-3.5 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 sm:gap-4 bg-slate-50/50 dark:bg-slate-900/40">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-linear-to-br from-amber-500/20 via-rose-500/20 to-cyan-500/20 border border-amber-500/30 flex items-center justify-center shrink-0">
              <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 fill-amber-500" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
                  ইউটিউব ট্রেন্ডিং কিওয়ার্ড ও SEO এক্সপ্লোরার
                </h2>
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 text-[10px] font-bold border border-cyan-500/30">
                  <Sparkles className="w-3 h-3 text-cyan-500" />
                  Live Keyword Research
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 line-clamp-1 sm:line-clamp-none">
                যেকোনো কিওয়ার্ড সার্চ করে ইনস্ট্যান্ট সার্চ ভলিউম, কম্পিটিশন, ভাইরাল স্কোর ও র‍্যাঙ্কিং ট্যাগ দেখুন
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={isLoading || isAnalyzing}
                title="রিফ্রেশ করুন"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isLoading || isAnalyzing ? 'animate-spin text-cyan-500' : ''}`}
                />
              </button>
            )}
            <button
              onClick={onClose}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 2. Custom Keyword Search & Analysis Input Bar */}
        <div className="p-3.5 sm:p-5 border-b border-slate-200 dark:border-slate-800 space-y-3 bg-white dark:bg-[#0c1017]">
          <form
            onSubmit={handleTriggerAnalyze}
            className="flex flex-col sm:flex-row gap-2.5 items-stretch"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-500" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="যেকোনো কিওয়ার্ড লিখে সার্চ করুন (যেমন:Video Editing, Bangla Vlog, রোস্টিং)..."
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 transition-all font-sans min-h-[44px]"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={isAnalyzing || !searchInput.trim()}
              className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm shadow-cyan-500/20 cursor-pointer disabled:opacity-50 shrink-0"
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

          {/* Region Switcher & Low Comp Toggle */}
          <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
            {/* Region Switcher */}
            <div className="flex items-center overflow-x-auto no-scrollbar rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 shrink-0">
              <button
                onClick={() => onRegionChange('ALL')}
                className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all cursor-pointer whitespace-nowrap shrink-0 min-h-[34px] ${
                  activeRegion === 'ALL'
                    ? 'bg-white text-slate-950 shadow-sm dark:bg-cyan-500 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                সব (All)
              </button>
              <button
                onClick={() => onRegionChange('BD')}
                className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0 min-h-[34px] ${
                  activeRegion === 'BD'
                    ? 'bg-white text-slate-950 shadow-sm dark:bg-cyan-500 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                <span>🇧🇩</span> বাংলাদেশ (BD)
              </button>
              <button
                onClick={() => onRegionChange('GLOBAL')}
                className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0 min-h-[34px] ${
                  activeRegion === 'GLOBAL'
                    ? 'bg-white text-slate-950 shadow-sm dark:bg-cyan-500 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                <span>🌍</span> গ্লোবাল (Global)
              </button>
            </div>

            {/* Low Competition Toggle */}
            <button
              onClick={() => setOnlyLowCompetition(!onlyLowCompetition)}
              className={`w-full sm:w-auto min-h-[38px] justify-center px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border shrink-0 ${
                onlyLowCompetition
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/40 shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${onlyLowCompetition ? 'bg-emerald-500 animate-ping' : 'bg-slate-400'}`}
              />
              <span>সহজ র‍্যাঙ্ক (Low Comp Only)</span>
            </button>
          </div>

          {/* Category Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3 text-cyan-500" /> নিশ:
            </span>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border shrink-0 min-h-[32px] ${
                  selectedCategory === cat
                    ? 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950 border-cyan-500 shadow-xs font-bold'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/60 dark:hover:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Batch Selection Action Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800/60 text-xs">
            <div className="flex items-center gap-3">
              <button
                onClick={handleSelectAll}
                className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400 cursor-pointer"
              >
                {selectedIds.length === filteredKeywords.length && filteredKeywords.length > 0 ? (
                  <CheckSquare className="w-4 h-4 text-cyan-500" />
                ) : (
                  <Square className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                )}
                <span>সবগুলো সিলেক্ট ({filteredKeywords.length})</span>
              </button>

              {selectedIds.length > 0 && (
                <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 font-bold text-[11px] border border-cyan-500/25">
                  {selectedIds.length} টি সিলেক্টেড
                </span>
              )}
            </div>

            {/* Copy Action Buttons */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                disabled={selectedIds.length === 0}
                onClick={handleCopySelectedAsTags}
                className="flex-1 sm:flex-initial min-h-[38px] px-3.5 py-1.5 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm shadow-cyan-500/20 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {copiedBatch === 'tags' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-slate-950 stroke-3" />
                    <span>ট্যাগ কপি সম্পন্ন!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-950" />
                    <span>সিলেক্টেড ট্যাগ কপি</span>
                  </>
                )}
              </button>

              <button
                disabled={selectedIds.length === 0}
                onClick={handleCopySelectedAsHashtags}
                className="flex-1 sm:flex-initial min-h-[38px] px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-slate-200 dark:border-slate-700 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {copiedBatch === 'hashtags' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500 stroke-3" />
                    <span>হ্যাশট্যাগ কপি সম্পন্ন!</span>
                  </>
                ) : (
                  <>
                    <Hash className="w-3.5 h-3.5 text-cyan-500" />
                    <span>হ্যাশট্যাগ আকারে</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* 3. Keywords List / Table Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {/* If Custom Keyword Overview is Active, Render SEO Card at Top */}
          {searchedKeywordMetrics && (
            <KeywordSeoOverviewCard
              metrics={searchedKeywordMetrics}
              onFilterVideos={(kw) => handleApplyFilter(kw)}
              onClear={onClearSearchedMetrics}
            />
          )}

          {(isLoading || isAnalyzing) && filteredKeywords.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <RefreshCw className="w-8 h-8 text-cyan-500 animate-spin mx-auto" />
              <p className="text-xs text-slate-600 dark:text-slate-400 font-mono">
                ইউটিউব ট্রেন্ডিং কিওয়ার্ড ও অ্যালগরিদম সিগন্যাল বিশ্লেষণ করা হচ্ছে...
              </p>
            </div>
          ) : filteredKeywords.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <SlidersHorizontal className="w-10 h-10 text-slate-600 dark:text-slate-400 mx-auto" />
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                কোনো ট্রেন্ডিং কিওয়ার্ড মেলেনি!
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
                অন্য কোনো কিওয়ার্ড লিখে উপরে সার্চ করুন অথবা ফিল্টার রিসেট করুন।
              </p>
              <button
                onClick={() => {
                  setSearchInput('');
                  setSelectedCategory('All');
                  setOnlyLowCompetition(false);
                  onRegionChange('ALL');
                  if (onClearSearchedMetrics) onClearSearchedMetrics();
                }}
                className="px-3 py-1.5 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs hover:bg-cyan-400 transition-colors cursor-pointer"
              >
                ফিল্টার রিসেট করুন
              </button>
            </div>
          ) : (
            filteredKeywords.map((item, idx) => {
              const isSelected = selectedIds.includes(item.id);

              return (
                <div
                  key={`${item.id}-${idx}`}
                  className={`p-3 sm:p-3.5 rounded-2xl border transition-all duration-150 flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-cyan-50/70 dark:bg-cyan-950/20 border-cyan-500/60 shadow-sm'
                      : 'bg-slate-50/50 hover:bg-slate-100/70 dark:bg-slate-900/40 dark:hover:bg-slate-900/80 border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {/* Left: Checkbox, Keyword, Badges & Tags */}
                  <div className="flex items-start sm:items-center gap-3 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleSelectOne(item.id)}
                      className="mt-0.5 sm:mt-0 p-1 text-slate-600 hover:text-cyan-600 dark:text-slate-400 dark:hover:text-cyan-500 transition-colors cursor-pointer shrink-0"
                    >
                      {isSelected ? (
                        <CheckSquare className="w-4 h-4 text-cyan-500" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs">
                          {item.region === 'BD' ? '🇧🇩' : '🌍'}
                        </span>

                        <h4
                          onClick={() => handleApplyFilter(item.keyword)}
                          className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white hover:text-cyan-600 dark:hover:text-cyan-400 cursor-pointer transition-colors"
                          title="ভিডিও ফিল্টার করতে ক্লিক করুন"
                        >
                          {item.keyword}
                        </h4>

                        <span className="px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {item.category}
                        </span>

                        {/* Velocity Badge */}
                        {item.velocity === 'Breakout' ? (
                          <span className="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-rose-50 text-rose-800 border border-rose-200 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/25 flex items-center gap-0.5">
                            <Zap className="w-2.5 h-2.5 fill-rose-500 text-rose-500" />
                            Breakout
                          </span>
                        ) : item.velocity === 'Hot' ? (
                          <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/25 flex items-center gap-0.5">
                            <Flame className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                            Hot
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-cyan-50 text-cyan-800 border border-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/25 flex items-center gap-0.5">
                            <TrendingUp className="w-2.5 h-2.5 text-cyan-600 dark:text-cyan-400" />
                            Rising
                          </span>
                        )}
                      </div>

                      {/* Related Tags Preview */}
                      {item.tags && item.tags.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                          <span className="text-[10px] text-slate-600 dark:text-slate-400 font-medium">ট্যাগ:</span>
                          {item.tags.slice(0, 4).map((tag, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] text-slate-700 dark:text-slate-300 font-mono bg-slate-100 dark:bg-slate-800/60 px-1.5 py-0.2 rounded border border-slate-200 dark:border-slate-700"
                            >
                              #{tag.replace(/\s+/g, '')}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Middle / Right: Metrics & Actions */}
                  <div className="flex items-center justify-between md:justify-end gap-3 sm:gap-4 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800">
                    {/* Search Volume */}
                    <div className="text-left md:text-right">
                      <div className="text-[10px] text-slate-600 dark:text-slate-400 uppercase font-semibold">
                        সার্চ ভলিউম
                      </div>
                      <div className="text-xs font-black text-slate-800 dark:text-slate-200 font-mono">
                        {item.searchVolume}
                      </div>
                    </div>

                    {/* Growth Rate */}
                    <div className="text-left md:text-right">
                      <div className="text-[10px] text-slate-600 dark:text-slate-400 uppercase font-semibold">
                        গ্রোথ
                      </div>
                      <div className="text-xs font-black text-cyan-700 dark:text-cyan-400 font-mono">
                        {item.growth}
                      </div>
                    </div>

                    {/* Competition */}
                    <div className="text-left md:text-right">
                      <div className="text-[10px] text-slate-600 dark:text-slate-400 uppercase font-semibold">
                        কম্পিটিশন
                      </div>
                      <div>
                        {item.competition === 'Low' ? (
                          <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30">
                            Low (সহজ)
                          </span>
                        ) : item.competition === 'Medium' ? (
                          <span className="px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/25">
                            Medium
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-500/15 dark:text-slate-300 dark:border-slate-500/25">
                            High
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Viral Potential Score */}
                    <div className="w-16 sm:w-20 text-left md:text-right">
                      <div className="text-[10px] text-slate-600 dark:text-slate-400 uppercase font-semibold flex items-center justify-between">
                        <span>ভাইরাল স্কোর</span>
                        <span className="font-mono font-bold text-amber-500">
                          {item.viralPotentialScore}
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1">
                        <div
                          className="bg-linear-to-r from-cyan-500 to-amber-500 h-full rounded-full transition-all duration-300"
                          style={{ width: `${item.viralPotentialScore}%` }}
                        />
                      </div>
                    </div>

                    {/* Direct Action Buttons */}
                    <div className="flex items-center gap-1.5 pl-2">
                      <button
                        onClick={() => handleApplyFilter(item.keyword)}
                        className="px-2.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer shadow-xs"
                        title="এই কিওয়ার্ড দিয়ে ভিডিও খুঁজুন"
                      >
                        <Search className="w-3 h-3" />
                        <span className="hidden sm:inline">ভিডিও</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopySingle(item)}
                        className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                        title="ট্যাগ কপি করুন"
                      >
                        {copiedSingleId === item.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500 stroke-3" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* 4. Modal Footer with Pro Tip */}
        <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="text-amber-500 font-bold shrink-0">💡 ইউটিউব র‍্যাঙ্কিং সিক্রেট:</span>
            <span>
              যেসব কিওয়ার্ডে <strong>Low Competition</strong> এবং <strong>Breakout Velocity</strong> রয়েছে, সেগুলোর উপর ভিডিও বানালে খুব দ্রুত ইউটিউব সার্চ ও রেকমেন্ডেশনে র‍্যাঙ্ক পাওয়া যায়।
            </span>
          </div>

          <button
            onClick={onClose}
            className="w-full sm:w-auto min-h-[40px] px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold transition-colors cursor-pointer shrink-0 flex items-center justify-center"
          >
            বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
};
