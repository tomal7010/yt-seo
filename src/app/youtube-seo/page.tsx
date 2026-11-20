'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Flame,
  Sparkles,
  Search,
  TrendingUp,
  Tag,
  Check,
  Copy,
  Hash,
  RefreshCw,
  Loader2,
  Filter,
  CheckSquare,
  Square,
  Zap,
  ArrowRight,
  Video,
  Radio,
  X,
  Layers,
  Key,
  ChevronDown,
  AlertCircle,
} from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  hydrateAuthThunk,
  verifySessionThunk,
  logout,
} from '@/store/slices/authSlice';
import {
  fetchTrendingKeywordsThunk,
  setSearchQuery,
  setSelectedTopic,
  setTimeframe,
  setMinVph,
  setMinOutlier,
  setMaxSubs,
  setVideoType,
  setSortBy,
  setViewMode,
  resetFilters,
  loadMoreVideos,
  showAllVideos,
  toggleSaveVideo,
  loadSavedVideos,
  setSelectedVideo,
  fetchVideosThunk,
  setSelectedKeywordRegion,
  setSelectedKeywordCategory,
  clearSearchedKeywordMetrics,
  hydrateApiKeyFromStorage,
  setIsApiModalOpen,
  setApiKey,
  clearApiKey,
  setRegionCode,
  setRadarTopicQuery,
  selectFilteredVideos,
  selectDisplayedVideos,
  selectHasActiveFilters,
  selectKpiStats,
  selectTrendingKeywords,
  selectTrendingLoading,
  selectSelectedKeywordRegion,
  selectSelectedKeywordCategory,
  selectSearchedKeywordMetrics,
  selectRelatedKeywords,
  selectIsAnalyzingKeyword,
} from '@/store/slices/videoSlice';
import { isValidSessionProof } from '@/services/tokenAuth';
import { QUICK_TOPICS } from '@/data/topics';
import type { TrendingKeywordItem, TrendingKeywordRegionFilter } from '@/types';

import { Navbar } from '@/components/layout/Navbar';
import {
  KpiStatsBar,
  FilterBar,
  VideoGrid,
  VideoTable,
  VideoModal,
  ApiKeyModal,
  ApiKeyRequiredCard,
  KeywordSeoOverviewCard,
} from '@/components/dashboard';
import {
  ViralTagGenerator,
  TitleSeoScoreChecker,
  AiContentStudio,
} from '@/components/seo';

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

const PRESET_TOPICS = [
  'AI Video Editing',
  'Bangla Vlog 2026',
  'Free Fire Gameplay',
  'Freelancing Guide',
  'Tech Review Bangla',
  'YouTube Shorts Viral',
  'Cooking Recipe Bangla',
  'Motivational Bangla',
];

export default function YouTubeSeoPage(): React.JSX.Element {
  const router = useRouter();
  const dispatch = useAppDispatch();

  // Auth State
  const { user, isAuthenticated, loading: authLoading, isHydrated } = useAppSelector(
    (state) => state.auth
  );

  // Video State & Selectors
  const videoState = useAppSelector((state) => state.video);
  const filteredVideos = useAppSelector(selectFilteredVideos);
  const displayedVideos = useAppSelector(selectDisplayedVideos);
  const kpiStats = useAppSelector(selectKpiStats);
  const hasActiveFilters = useAppSelector(selectHasActiveFilters);

  // Redux SEO State
  const trendingKeywords = useAppSelector(selectTrendingKeywords);
  const isTrendingLoading = useAppSelector(selectTrendingLoading);
  const activeRegion = useAppSelector(selectSelectedKeywordRegion);
  const activeCategory = useAppSelector(selectSelectedKeywordCategory);
  const searchedKeywordMetrics = useAppSelector(selectSearchedKeywordMetrics);
  const relatedKeywords = useAppSelector(selectRelatedKeywords);
  const isAnalyzingKeyword = useAppSelector(selectIsAnalyzingKeyword);

  // Local State
  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<
    'trending' | 'research' | 'videos' | 'ai-content' | 'tags' | 'title'
  >('trending');

  // AI Content Studio Pre-fill Topic & Niche
  const [aiStudioTopic, setAiStudioTopic] = useState<string>('');
  const [aiStudioNiche, setAiStudioNiche] = useState<string>('');

  const handleJumpToAiStudio = (keyword: string, category?: string) => {
    setAiStudioTopic(keyword);
    if (category && category !== 'All') {
      setAiStudioNiche(category);
    }
    setActiveTab('ai-content');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Tab 1 (Trending Radar) Local Filters & Multi-Select
  const [radarSearchText, setRadarSearchText] = useState<string>('');
  const [onlyLowCompetition, setOnlyLowCompetition] = useState<boolean>(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);
  const [copiedSingleId, setCopiedSingleId] = useState<string | null>(null);

  // Tab 2 (Custom Keyword Research) Input
  const [customKeywordInput, setCustomKeywordInput] = useState<string>('');
  const [copiedRelatedKeyword, setCopiedRelatedKeyword] = useState<string | null>(null);

  // 1. Initial Client Hydration & API Key hydration
  useEffect(() => {
    setIsMounted(true);
    dispatch(hydrateAuthThunk());
    dispatch(hydrateApiKeyFromStorage());
  }, [dispatch]);

  // 2. Load Saved Videos from storage when authenticated user is determined
  useEffect(() => {
    if (isMounted) {
      dispatch(loadSavedVideos(user?.uid));
    }
  }, [isMounted, user?.uid, dispatch]);

  // 3. Route Guard: Ensure user has an active, cryptographically valid session proof
  useEffect(() => {
    if (isMounted && isHydrated && !authLoading) {
      if (!isAuthenticated || !isValidSessionProof(user)) {
        router.replace('/');
      }
    }
  }, [isMounted, isHydrated, authLoading, isAuthenticated, user, router]);

  // 4. Real-Time Token Security Heartbeat: verifies session against MongoDB Atlas periodically
  useEffect(() => {
    if (!isAuthenticated || !user) return;
    const heartbeatTimer = setInterval(() => {
      dispatch(verifySessionThunk());
    }, 15000);
    return () => clearInterval(heartbeatTimer);
  }, [isAuthenticated, user, dispatch]);

  // 5. Initial Fetch of Live Trending Keywords (only when valid API key is present)
  useEffect(() => {
    if (isAuthenticated && videoState.apiKey && trendingKeywords.length === 0) {
      dispatch(fetchTrendingKeywordsThunk({ region: activeRegion }));
    }
  }, [isAuthenticated, videoState.apiKey, trendingKeywords.length, activeRegion, dispatch]);

  // 6. Ensure Videos Dataset is Loaded (only when valid API key is present)
  useEffect(() => {
    if (isAuthenticated && videoState.apiKey && videoState.videos.length === 0) {
      dispatch(fetchVideosThunk());
    }
  }, [isAuthenticated, videoState.apiKey, videoState.videos.length, dispatch]);

  // 7. Auto-fetch real data when switching tabs if key is present
  useEffect(() => {
    if (!isAuthenticated || !videoState.apiKey) return;

    if (activeTab === 'trending' && trendingKeywords.length === 0) {
      dispatch(fetchTrendingKeywordsThunk({ region: activeRegion }));
    } else if (activeTab === 'videos' && videoState.videos.length === 0) {
      dispatch(fetchVideosThunk());
    }
  }, [activeTab, isAuthenticated, videoState.apiKey, trendingKeywords.length, videoState.videos.length, activeRegion, dispatch]);

  // Filtered Trending Keywords for Tab 1
  const filteredTrendingKeywords = useMemo(() => {
    const matched = trendingKeywords.filter((item) => {
      // Region Filter
      if (activeRegion !== 'ALL' && item.region !== activeRegion) {
        return false;
      }
      // Category Filter
      if (activeCategory !== 'All' && item.category !== activeCategory) {
        return false;
      }
      // Low Competition Filter
      if (onlyLowCompetition && item.competition !== 'Low') {
        return false;
      }
      // Search text filter
      if (radarSearchText.trim()) {
        const query = radarSearchText.toLowerCase().trim();
        const matchesKeyword = item.keyword.toLowerCase().includes(query);
        const matchesCategory = item.category.toLowerCase().includes(query);
        if (!matchesKeyword && !matchesCategory) return false;
      }
      return true;
    });

    // Deduplicate by normalized lowercase keyword and item.id
    const seen = new Set<string>();
    const deduplicated: TrendingKeywordItem[] = [];
    for (const item of matched) {
      const normalizedKey = item.keyword.trim().toLowerCase();
      if (!seen.has(normalizedKey) && !seen.has(item.id)) {
        seen.add(normalizedKey);
        seen.add(item.id);
        deduplicated.push(item);
      }
    }
    return deduplicated;
  }, [trendingKeywords, activeRegion, activeCategory, onlyLowCompetition, radarSearchText]);

  // Handlers for Tab 1 (Trending Keywords Radar)
  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelectAll = () => {
    if (selectedIds.size === filteredTrendingKeywords.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredTrendingKeywords.map((k) => k.id)));
    }
  };

  const handleCopySelected = (format: 'comma' | 'hashtag') => {
    const selectedKeywords = trendingKeywords
      .filter((k) => selectedIds.has(k.id))
      .map((k) => k.keyword);

    if (selectedKeywords.length === 0) return;

    let textToCopy = '';
    if (format === 'comma') {
      textToCopy = selectedKeywords.join(', ');
    } else {
      textToCopy = selectedKeywords
        .map((k) => `#${k.replace(/\s+/g, '')}`)
        .join(' ');
    }

    navigator.clipboard.writeText(textToCopy);
    setCopyFeedback(
      format === 'comma'
        ? `${selectedKeywords.length}টি কিওয়ার্ড ট্যাগ হিসেবে কপি হয়েছে!`
        : `${selectedKeywords.length}টি হ্যাশট্যাগ কপি হয়েছে!`
    );
    setTimeout(() => setCopyFeedback(null), 2500);
  };

  const handleCopySingleKeyword = (keyword: string, id: string) => {
    navigator.clipboard.writeText(keyword);
    setCopiedSingleId(id);
    setTimeout(() => setCopiedSingleId(null), 1800);
  };

  // Cross-tab interaction: filters videos and switches to the Viral Videos tab on the SAME page
  const handleFilterVideosInTab = (keyword: string) => {
    dispatch(setSearchQuery(keyword));
    dispatch(fetchVideosThunk({ customQuery: keyword }));
    setActiveTab('videos');
  };

  const handleRefreshTrending = () => {
    dispatch(fetchTrendingKeywordsThunk({ region: activeRegion }));
  };

  // Handlers for Tab 2 (Custom Keyword Research)
  const handleAnalyzeCustomKeyword = (kw?: string) => {
    const targetQuery = (kw ?? customKeywordInput).trim();
    if (!targetQuery) return;
    setCustomKeywordInput(targetQuery);
    dispatch(fetchTrendingKeywordsThunk({ query: targetQuery, region: activeRegion }));
  };

  const handleCopyRelatedTag = (keyword: string) => {
    navigator.clipboard.writeText(keyword);
    setCopiedRelatedKeyword(keyword);
    setTimeout(() => setCopiedRelatedKeyword(null), 1800);
  };

  const handleLogout = () => {
    dispatch(logout());
    router.replace('/');
  };

  const handleToggleSave = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    dispatch(toggleSaveVideo({ id, userUid: user?.uid }));
  };

  const handleFetchVideos = (customQuery?: string) => {
    dispatch(fetchVideosThunk({ customQuery }));
  };

  const handleRegionChange = (newRegion: string) => {
    dispatch(setRegionCode(newRegion));
    dispatch(fetchVideosThunk({ regionCode: newRegion, customQuery: videoState.radarTopicQuery }));
  };

  const handleScanRadar = (topic?: string) => {
    const q = topic !== undefined ? topic : videoState.radarTopicQuery;
    dispatch(fetchVideosThunk({ customQuery: q, regionCode: videoState.regionCode }));
  };

  const handleKeySuccess = () => {
    if (activeTab === 'trending') {
      dispatch(fetchTrendingKeywordsThunk({ region: activeRegion }));
    } else if (activeTab === 'research') {
      if (customKeywordInput.trim()) {
        handleAnalyzeCustomKeyword();
      } else {
        dispatch(fetchTrendingKeywordsThunk({ region: activeRegion }));
      }
    } else if (activeTab === 'videos') {
      handleFetchVideos();
    }
  };

  // Hydration safety: render matching loading state
  if (!isMounted || !isHydrated || authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#070A11] flex items-center justify-center transition-colors">
        <div className="flex flex-col items-center gap-4 text-cyan-600 dark:text-cyan-400">
          <Loader2 className="w-9 h-9 animate-spin text-cyan-600 dark:text-cyan-400" />
          <p className="text-xs font-mono text-slate-600 dark:text-slate-400 tracking-wider">
            ইউটিউব এসইও স্টুডিও লোড হচ্ছে...
          </p>
        </div>
      </div>
    );
  }

  // Route Guard fallback render while redirecting
  if (!isAuthenticated || !isValidSessionProof(user)) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#070A11] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-rose-500">
          <p className="text-sm font-semibold">অননুমোদিত অ্যাক্সেস। রিডাইরেক্ট করা হচ্ছে...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100/80 dark:bg-[#070A11] text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-250">
      {/* 1. Global Navigation Bar */}
      <Navbar onLogout={handleLogout} />

      {/* 2. Sub-Header: Back to Dashboard, BBT Secret Code & Workspace Title */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0B0F17]/90 backdrop-blur-md sticky top-16 z-30 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          
          
          {/* Left: Back Button & Title 
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white hover:bg-slate-100 text-slate-800 dark:bg-slate-900/80 dark:hover:bg-slate-800 text-xs font-bold dark:text-slate-300 dark:hover:text-white transition-all cursor-pointer shadow-xs active:scale-95 shrink-0"
              title="ভাইরাল ভিডিও ড্যাশবোর্ডে ফিরে যান"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>ড্যাশবোর্ড</span>
            </Link>

            <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white">
                  YouTube SEO & Growth Studio
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-linear-to-r from-cyan-500/20 to-blue-500/20 text-cyan-800 dark:text-cyan-300 border border-cyan-500/30">
                  <Sparkles className="w-2.5 h-2.5 text-amber-500" /> PRO Suite
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 hidden sm:block">
                লাইভ ট্রেন্ডিং কিওয়ার্ড, কাস্টম এসইও অ্যানালাইজার, ভাইরাল ট্যাগ ও ভাইরাল ভিডিও রাডার
              </p>
            </div>
          </div> */}

          {/* Right: BBT Secret Code Badge & Quick Tab Switcher */}
          <div className="flex items-center flex-wrap gap-2 w-full lg:w-auto justify-between lg:justify-end">
            {/* BBT Secret Code Live Interactive Badge/Button */}
            <button
              type="button"
              onClick={() => dispatch(setIsApiModalOpen(true))}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer active:scale-95 shadow-xs ${
                videoState.isLiveMode
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 dark:border-emerald-500/40 dark:text-emerald-300'
                  : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-800 dark:text-slate-300'
              }`}
              title={
                videoState.isLiveMode
                  ? '🟢 BBT Secret Code Live (YouTube Data API সংযুক্ত) - পরিবর্তন বা ডিসকানেক্ট করুন'
                  : 'YouTube Data API / Secret Code সেটআপ করুন'
              }
            >
              <div className="relative flex items-center justify-center">
                <Key
                  className={`w-3.5 h-3.5 ${
                    videoState.isLiveMode ? 'text-emerald-600 dark:text-emerald-500' : 'text-cyan-600 dark:text-cyan-500'
                  }`}
                />
                {videoState.isLiveMode && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                )}
              </div>
              <span className="font-extrabold whitespace-nowrap">
                {videoState.isLiveMode ? '🟢 BBT Secret Code Live' : 'BBT Secret Code'}
              </span>
              <div className="flex items-center gap-1.5 pl-1.5 border-l border-slate-300 dark:border-slate-700">
                <span
                  className={`w-2 h-2 rounded-full ${
                    videoState.isLiveMode ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                  }`}
                />
                <span className="text-[10px] uppercase font-black tracking-wide">
                  {videoState.isLiveMode ? 'Change / Clear' : 'Setup'}
                </span>
              </div>
            </button>

            {/* Quick Tab Switcher Pills */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-xs font-bold overflow-x-auto scrollbar-none">
              <button
                type="button"
                onClick={() => setActiveTab('trending')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'trending'
                    ? 'bg-white text-slate-950 shadow-sm dark:bg-cyan-500 dark:text-slate-950 font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-rose-500 fill-rose-500/20" />
                <span>ট্রেন্ডিং কিওয়ার্ড</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('research')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'research'
                    ? 'bg-white text-slate-950 shadow-sm dark:bg-cyan-500 dark:text-slate-950 font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                <Search className="w-3.5 h-3.5 text-rose-500" />
                <span>কিওয়ার্ড রিসার্চ</span>
              </button>

              {/* Viral Videos Radar Dedicated Tab */}
              <button
                type="button"
                onClick={() => setActiveTab('videos')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'videos'
                    ? 'bg-white text-slate-950 shadow-sm dark:bg-cyan-500 dark:text-slate-950 font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                <Radio className="w-3.5 h-3.5 text-rose-500" />
                <span>ভাইরাল ভিডিও রাডার</span>
              </button>

              {/* AI Content Studio Tab */}
              <button
                type="button"
                onClick={() => setActiveTab('ai-content')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'ai-content'
                    ? 'bg-linear-to-r from-purple-600 to-pink-600 text-white shadow-sm font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>AI কন্টেন্ট ক্রিয়েটর (AI Content Creator)</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('tags')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'tags'
                    ? 'bg-white text-slate-950 shadow-sm dark:bg-cyan-500 dark:text-slate-950 font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                <Tag className="w-3.5 h-3.5 text-amber-500" />
                <span>ভাইরাল ট্যাগ জেনারেটর</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('title')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'title'
                    ? 'bg-white text-slate-950 shadow-sm dark:bg-cyan-500 dark:text-slate-950 font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                <span>টাইটেল ও এসইও চেকার</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Main Workspace Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1 w-full space-y-6">
        {activeTab === 'ai-content' ? (
          <AiContentStudio
            initialTopic={aiStudioTopic}
            initialNiche={aiStudioNiche}
            onClearInitialTopic={() => {
              setAiStudioTopic('');
              setAiStudioNiche('');
            }}
          />
        ) : !videoState.apiKey ? (
          <ApiKeyRequiredCard
            featureName={
              activeTab === 'trending'
                ? '🔥 লাইভ ট্রেন্ডিং কিওয়ার্ড রাডার'
                : activeTab === 'research'
                ? '🔍 কিওয়ার্ড রিসার্চ ও লাইভ এসইও অ্যানালাইজার'
                : activeTab === 'videos'
                ? '📡 ভাইরাল ভিডিও রাডার ও আউটলায়ার অ্যানালিটিক্স'
                : activeTab === 'tags'
                ? '🏷️ ভাইরাল ট্যাগ জেনারেটর'
                : '⚡ টাইটেল ও এসইও চেকার'
            }
            onKeySuccess={handleKeySuccess}
          />
        ) : (
          <>
            {/* ========================================================================= */}
            {/* TAB 1: 🔥 Live Trending Keywords Radar                                    */}
            {/* ========================================================================= */}
            {activeTab === 'trending' && (
              <div className="space-y-6 animate-fadeIn">
            {/* Header Card */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E131F]/80 p-5 sm:p-6 shadow-xs">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-linear-to-br from-rose-500 to-amber-500 flex items-center justify-center text-white shadow-md shadow-rose-500/20">
                      <Flame className="w-5 h-5 fill-white/20" />
                    </div>
                    <div>
                      <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                        লাইভ ইউটিউব ট্রেন্ডিং কিওয়ার্ড রাডার
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/20">
                          Live Radar
                        </span>
                      </h2>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        বাংলাদেশ ও বৈশ্বিক ইউটিউবে এখন কোন টপিক ও কিওয়ার্ডগুলো দ্রুত সার্চ হচ্ছে এবং ভিউ পাচ্ছে
                      </p>
                    </div>
                  </div>
                </div>

                {/* Region Filter Buttons & Refresh */}
                <div className="flex items-center flex-wrap gap-2">
                  <div className="p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-1">
                    {(['ALL', 'BD', 'GLOBAL'] as TrendingKeywordRegionFilter[]).map((region) => (
                      <button
                        key={region}
                        type="button"
                        onClick={() => {
                          dispatch(setSelectedKeywordRegion(region));
                          dispatch(fetchTrendingKeywordsThunk({ region }));
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          activeRegion === region
                            ? 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950 font-bold shadow-xs'
                            : 'text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                        }`}
                      >
                        {region === 'ALL' && 'সবগুলো (Global & BD)'}
                        {region === 'BD' && '🇧🇩 বাংলাদেশ (BD)'}
                        {region === 'GLOBAL' && '🌍 গ্লোবাল (Global)'}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleRefreshTrending}
                    disabled={isTrendingLoading}
                    className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                    title="রিলোড করুন"
                  >
                    <RefreshCw
                      className={`w-4 h-4 ${
                        isTrendingLoading ? 'animate-spin text-cyan-500' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Filters & Search Toolbar */}
              <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800/80 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                {/* Search in keywords */}
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600 dark:text-slate-400" />
                  <input
                    type="text"
                    value={radarSearchText}
                    onChange={(e) => setRadarSearchText(e.target.value)}
                    placeholder="ট্রেন্ডিং কিওয়ার্ডের মধ্যে খুঁজুন..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl text-xs bg-white dark:bg-slate-900/80 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                  />
                  {radarSearchText && (
                    <button
                      type="button"
                      onClick={() => setRadarSearchText('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Low Competition Checkbox */}
                <button
                  type="button"
                  onClick={() => setOnlyLowCompetition((prev) => !prev)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 cursor-pointer ${
                    onlyLowCompetition
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-800 dark:text-emerald-300 font-bold'
                      : 'bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-400'
                  }`}
                >
                  <Filter className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-500" />
                  <span>সহজ র‍্যাঙ্ক (Low Competition)</span>
                </button>
              </div>

              {/* Category Pills */}
              <div className="mt-3 flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => dispatch(setSelectedKeywordCategory(cat))}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      activeCategory === cat
                        ? 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950 font-bold shadow-xs'
                        : 'bg-white hover:bg-slate-100 text-slate-700 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-800'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Bulk Selection Actions Bar */}
            {selectedIds.size > 0 && (
              <div className="rounded-xl p-3 bg-linear-to-r from-cyan-500/15 via-blue-500/15 to-indigo-500/15 border border-cyan-500/30 flex items-center justify-between flex-wrap gap-2 animate-fadeIn">
                <div className="flex items-center gap-2 text-xs font-bold text-cyan-800 dark:text-cyan-200">
                  <CheckSquare className="w-4 h-4 text-cyan-500" />
                  <span>{selectedIds.size}টি কিওয়ার্ড সিলেক্ট করা হয়েছে</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopySelected('comma')}
                    className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>কপি ট্যাগ (ট্যাগ বক্সে পেস্ট করুন)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopySelected('hashtag')}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-700 dark:hover:bg-slate-600 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                  >
                    <Hash className="w-3.5 h-3.5" />
                    <span>কপি হ্যাশট্যাগ</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedIds(new Set())}
                    className="p-1.5 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer text-xs"
                    title="ক্লিয়ার"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Notification message */}
            {copyFeedback && (
              <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fadeIn">
                <Check className="w-4 h-4" />
                <span>{copyFeedback}</span>
              </div>
            )}

            {/* Trending Keywords List / Table */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E131F] overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-900/80 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="py-3.5 pl-4 pr-2 w-10">
                        <button
                          type="button"
                          onClick={handleSelectAll}
                          className="text-slate-600 hover:text-cyan-600 dark:text-slate-400 dark:hover:text-cyan-500 cursor-pointer"
                        >
                          {selectedIds.size === filteredTrendingKeywords.length &&
                          filteredTrendingKeywords.length > 0 ? (
                            <CheckSquare className="w-4 h-4 text-cyan-500" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </th>
                      <th className="py-3.5 px-3">ট্রেন্ডিং কিওয়ার্ড (Keyword)</th>
                      <th className="py-3.5 px-3">ক্যাটাগরি & রিজিয়ন</th>
                      <th className="py-3.5 px-3">সার্চ ভলিউম</th>
                      <th className="py-3.5 px-3">গ্রোথ ট্রেন্ড</th>
                      <th className="py-3.5 px-3">কম্পিটিশন</th>
                      <th className="py-3.5 px-3">ভাইরাল স্কোর</th>
                      <th className="py-3.5 pr-4 pl-3 text-right">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                    {filteredTrendingKeywords.map(
                      (item: TrendingKeywordItem, index: number) => {
                        const isSelected = selectedIds.has(item.id);
                        const isBreakout = item.velocity === 'Breakout';
                        const isHot = item.velocity === 'Hot';

                        return (
                          <tr
                            key={`${item.id}-${index}`}
                            className={`hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors ${
                              isSelected ? 'bg-cyan-500/5 dark:bg-cyan-500/10' : ''
                            }`}
                          >
                            <td className="py-3.5 pl-4 pr-2">
                              <button
                                type="button"
                                onClick={() => handleToggleSelect(item.id)}
                                className="text-slate-600 hover:text-cyan-600 dark:text-slate-400 dark:hover:text-cyan-500 cursor-pointer"
                              >
                                {isSelected ? (
                                  <CheckSquare className="w-4 h-4 text-cyan-500" />
                                ) : (
                                  <Square className="w-4 h-4" />
                                )}
                              </button>
                            </td>

                            {/* Keyword name & rank */}
                            <td className="py-3.5 px-3">
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-mono text-slate-600 dark:text-slate-400 w-4">
                                  {index + 1}
                                </span>
                                <div>
                                  <span className="font-bold text-slate-900 dark:text-white text-sm">
                                    {item.keyword}
                                  </span>
                                  {isBreakout && (
                                    <span className="ml-2 inline-flex items-center text-[9px] font-black uppercase px-1.5 py-0.2 rounded-full bg-linear-to-r from-rose-500 to-amber-500 text-slate-950">
                                      🔥 Breakout
                                    </span>
                                  )}
                                  {isHot && (
                                    <span className="ml-2 inline-flex items-center text-[9px] font-black uppercase px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                                      Hot
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>

                            {/* Category & Region */}
                            <td className="py-3.5 px-3">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 text-[11px] font-semibold">
                                  {item.category}
                                </span>
                                <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                                  {item.region === 'BD' ? '🇧🇩 BD' : '🌍 Global'}
                                </span>
                              </div>
                            </td>

                            {/* Search Volume */}
                            <td className="py-3.5 px-3 font-semibold text-slate-700 dark:text-slate-300">
                              {item.searchVolume}
                            </td>

                            {/* Growth */}
                            <td className="py-3.5 px-3">
                              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-bold">
                                <TrendingUp className="w-3.5 h-3.5" />
                                {item.growth}
                              </span>
                            </td>

                            {/* Competition */}
                            <td className="py-3.5 px-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                                  item.competition === 'Low'
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-300'
                                    : item.competition === 'Medium'
                                    ? 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-500/15 dark:border-amber-500/30 dark:text-amber-300'
                                    : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-500/15 dark:border-rose-500/30 dark:text-rose-300'
                                }`}
                              >
                                {item.competition === 'Low' && 'Low (সহজ র‍্যাঙ্ক)'}
                                {item.competition === 'Medium' && 'Medium'}
                                {item.competition === 'High' && 'High'}
                              </span>
                            </td>

                            {/* Viral Score */}
                            <td className="py-3.5 px-3">
                              <div className="flex items-center gap-2">
                                <div className="w-16 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${
                                      item.viralPotentialScore >= 80
                                        ? 'bg-emerald-500'
                                        : item.viralPotentialScore >= 65
                                        ? 'bg-cyan-500'
                                        : 'bg-amber-500'
                                    }`}
                                    style={{ width: `${item.viralPotentialScore}%` }}
                                  />
                                </div>
                                <span className="font-mono font-bold text-xs text-slate-900 dark:text-slate-200">
                                  {item.viralPotentialScore}
                                </span>
                              </div>
                            </td>

                            {/* Action Buttons: Switches to Viral Videos Tab on SAME page */}
                            <td className="py-3.5 pr-4 pl-3 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {/* 1-Click AI Content Studio shortcut button */}
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleJumpToAiStudio(item.keyword, item.category)
                                  }
                                  className="px-2.5 py-1.5 rounded-lg bg-linear-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs active:scale-95 shrink-0"
                                  title="✨ এই কিওয়ার্ড দিয়ে AI স্ক্রিপ্ট ও টাইটেল তৈরি করুন"
                                >
                                  <Sparkles className="w-3 h-3 text-amber-300" />
                                  <span className="hidden xl:inline">✨ AI দিয়ে কন্টেন্ট বানান</span>
                                  <span className="xl:hidden">AI কন্টেন্ট</span>
                                </button>

                                {/* 1-Click Copy Tag */}
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopySingleKeyword(item.keyword, item.id)
                                  }
                                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white transition-all cursor-pointer"
                                  title="ট্যাগ কপি করুন"
                                >
                                  {copiedSingleId === item.id ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-500" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>

                                {/* View Videos for this keyword on this page */}
                                <button
                                  type="button"
                                  onClick={() => handleFilterVideosInTab(item.keyword)}
                                  className="px-2.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-600 dark:hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs active:scale-95"
                                  title="এই কিওয়ার্ডের ভাইরাল ভিডিও দেখুন"
                                >
                                  <Video className="w-3 h-3" />
                                  <span className="hidden sm:inline">ভিডিও দেখুন</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      }
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: 🔍 Custom Keyword Search & Analyzer                                */}
        {/* ========================================================================= */}
        {activeTab === 'research' && (
          <div className="space-y-6 animate-fadeIn">
            {/* Search Input Box Card */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E131F]/80 p-5 sm:p-6 shadow-xs">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-9 h-9 rounded-xl bg-linear-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20">
                  <Search className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                    যেকোনো কিওয়ার্ড সার্চ ও লাইভ এসইও অ্যানালাইজার
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    বাংলা বা ইংরেজিতে যেকোনো টপিক লিখে সার্চ করুন — সরাসরি ইউটিউবের লাইভ সার্চ ডেটা ও মেট্রিক্স বের করুন
                  </p>
                </div>
              </div>

              {/* Main Search Bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 mt-4">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600 dark:text-slate-400" />
                  <input
                    type="text"
                    value={customKeywordInput}
                    onChange={(e) => setCustomKeywordInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAnalyzeCustomKeyword();
                    }}
                    placeholder="যেকোনো কিওয়ার্ড লিখুন (যেমন: AI Video Editing, Bangla Vlog, রোস্টিং, Free Fire Update)..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-sm bg-white dark:bg-slate-900/90 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                  />
                  {customKeywordInput && (
                    <button
                      type="button"
                      onClick={() => setCustomKeywordInput('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleAnalyzeCustomKeyword()}
                  disabled={isAnalyzingKeyword || !customKeywordInput.trim()}
                  className="px-5 py-3 rounded-xl bg-linear-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:brightness-110 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-cyan-500/20 active:scale-95 disabled:opacity-50"
                >
                  {isAnalyzingKeyword ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>অ্যানালাইজ হচ্ছে...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4" />
                      <span>অ্যানালাইজ করুন</span>
                    </>
                  )}
                </button>
              </div>

              {/* Preset Search Pills */}
              <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800/80 flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 mr-1">জনপ্রিয় টপিক:</span>
                {PRESET_TOPICS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => handleAnalyzeCustomKeyword(topic)}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-cyan-700 dark:hover:text-cyan-400 transition-all cursor-pointer border border-slate-200 dark:border-slate-800"
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>

            {/* Analyzed Overview Card */}
            {searchedKeywordMetrics && (
              <div className="space-y-3">
                <KeywordSeoOverviewCard
                  metrics={searchedKeywordMetrics}
                  onFilterVideos={(kw) => handleFilterVideosInTab(kw)}
                  onClear={() => dispatch(clearSearchedKeywordMetrics())}
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      handleJumpToAiStudio(
                        searchedKeywordMetrics.keyword,
                        searchedKeywordMetrics.category
                      )
                    }
                    className="px-4 py-2.5 rounded-xl bg-linear-to-r from-purple-600 via-pink-600 to-rose-600 hover:from-purple-500 hover:to-pink-500 text-white text-xs font-bold flex items-center gap-2 shadow-md shadow-purple-500/20 cursor-pointer active:scale-95 transition-all"
                  >
                    <Sparkles className="w-4 h-4 text-amber-300 fill-amber-300/20" />
                    <span>✨ &apos;{searchedKeywordMetrics.keyword}&apos; দিয়ে AI ভাইরাল স্ক্রিপ্ট ও টাইটেল বানান</span>
                  </button>
                </div>
              </div>
            )}

            {/* Autocomplete Long-Tail Suggestions Table */}
            {relatedKeywords.length > 0 && (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E131F] overflow-hidden shadow-xs">
                <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-cyan-600 dark:text-cyan-500" />
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                      লাইভ ইউটিউব অটো-কমপ্লিট ও রিলেটেড লং-টেইল কিওয়ার্ডসমূহ ({relatedKeywords.length})
                    </h3>
                  </div>
                  <span className="text-[11px] text-slate-600 dark:text-slate-400 font-mono">
                    Direct from YouTube Suggest
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-900/80 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 font-bold uppercase tracking-wider">
                      <tr>
                        <th className="py-3 px-4">রিলেটেড কিওয়ার্ড</th>
                        <th className="py-3 px-3">সার্চ ভলিউম</th>
                        <th className="py-3 px-3">কম্পিটিশন লেভেল</th>
                        <th className="py-3 px-3">গ্রোথ ট্রেন্ড</th>
                        <th className="py-3 px-3">ভাইরাল স্কোর</th>
                        <th className="py-3 pr-4 pl-3 text-right">অ্যাকশন</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                      {relatedKeywords.map((item, idx) => (
                        <tr
                          key={`${item.id}-${idx}`}
                          className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                            {item.keyword}
                          </td>
                          <td className="py-3 px-3 font-semibold text-slate-700 dark:text-slate-300">
                            {item.searchVolume}
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                item.competition === 'Low'
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-300'
                                  : item.competition === 'Medium'
                                  ? 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-500/15 dark:border-amber-500/30 dark:text-amber-300'
                                  : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-500/15 dark:border-rose-500/30 dark:text-rose-300'
                              }`}
                            >
                              {item.competition}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-semibold text-emerald-700 dark:text-emerald-400">
                            {item.growth}
                          </td>
                          <td className="py-3 px-3 font-mono font-bold text-slate-900 dark:text-slate-200">
                            {item.viralPotentialScore}/100
                          </td>
                          <td className="py-3 pr-4 pl-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* 1-Click AI Content Studio shortcut button */}
                              <button
                                type="button"
                                onClick={() =>
                                  handleJumpToAiStudio(item.keyword, item.category)
                                }
                                className="px-2.5 py-1.5 rounded-lg bg-linear-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs active:scale-95 shrink-0"
                                title="✨ এই কিওয়ার্ড দিয়ে AI স্ক্রিপ্ট ও টাইটেল তৈরি করুন"
                              >
                                <Sparkles className="w-3 h-3 text-amber-300" />
                                <span>AI কন্টেন্ট</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleCopyRelatedTag(item.keyword)}
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-400 transition-all cursor-pointer"
                                title="ট্যাগ কপি করুন"
                              >
                                {copiedRelatedKeyword === item.keyword ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-500" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => handleFilterVideosInTab(item.keyword)}
                                className="px-2.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-600 dark:hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs active:scale-95"
                                title="এই কিওয়ার্ডের ভিডিও দেখুন"
                              >
                                <span>ভিডিও দেখুন</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: 🏷️ Viral Tag Generator & Extractor                                 */}
        {/* ========================================================================= */}
        {activeTab === 'tags' && (
          <div className="space-y-6 animate-fadeIn">
            <ViralTagGenerator
              onNavigateToDashboard={(keyword) => handleFilterVideosInTab(keyword)}
            />
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: ⚡ Title & SEO Score Checker                                      */}
        {/* ========================================================================= */}
        {activeTab === 'title' && (
          <div className="space-y-6 animate-fadeIn">
            <TitleSeoScoreChecker />
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: 📡 Viral Videos Radar (Full Embedded Experience)                   */}
        {/* ========================================================================= */}
        {activeTab === 'videos' && (
          <div className="space-y-6 animate-fadeIn">
            {/* Header Card for Viral Video Radar */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E131F]/80 p-5 sm:p-6 shadow-xs">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-linear-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20">
                    <Radio className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                      📡 ভাইরাল ভিডিও রাডার ও আউটলায়ার অ্যানালিটিক্স
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
                        Live Radar
                      </span>
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      দেশ ও বিষয়ভিত্তিক রিয়েল ইউটিউব ভিডিও ট্রেন্ডস, ভাইরাল VPH ও আউটলায়ার স্কোর অ্যানালিটিক্স
                    </p>
                  </div>
                </div>

                {/* Country Quick Selector Pills & Refresh / Scan */}
                <div className="flex items-center flex-wrap gap-2">
                  <div className="p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-1">
                    {[
                      { code: 'BD', label: '🇧🇩 বাংলাদেশ (BD)' },
                      { code: 'US', label: '🇺🇸 US' },
                      { code: 'IN', label: '🇮🇳 India' },
                      { code: 'GB', label: '🇬🇧 UK' },
                      { code: 'ALL', label: '🌍 গ্লোবাল' },
                    ].map((item) => (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => handleRegionChange(item.code)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          videoState.regionCode === item.code
                            ? 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950 font-bold shadow-xs'
                            : 'text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleScanRadar()}
                    disabled={videoState.isLoadingLive}
                    className="px-3.5 py-2 rounded-xl bg-linear-to-r from-cyan-600 to-blue-600 hover:brightness-110 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-md shadow-cyan-500/20 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${
                        videoState.isLoadingLive ? 'animate-spin' : ''
                      }`}
                    />
                    <span>রাডার রিফ্রেশ</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Top KPI Stats Overview Cards */}
            <KpiStatsBar stats={kpiStats} totalVideosCount={filteredVideos.length} />

            {/* Global Error Banner if any */}
            {videoState.error && (
              <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between text-xs text-rose-700 dark:text-rose-300">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-500 dark:text-rose-400" />
                  <span>{videoState.error}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleFetchVideos()}
                  className="px-3 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 dark:bg-rose-500/20 dark:hover:bg-rose-500/30 text-rose-700 dark:text-rose-200 font-medium flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> আবার চেষ্টা করুন
                </button>
              </div>
            )}

            {/* Full Search & Filter Bar */}
            <FilterBar
              searchQuery={videoState.searchQuery}
              onSearchChange={(q) => dispatch(setSearchQuery(q))}
              isLiveMode={videoState.isLiveMode}
              isLoadingLive={videoState.isLoadingLive}
              onLiveSearch={() => handleScanRadar(videoState.radarTopicQuery || videoState.searchQuery)}
              radarTopicQuery={videoState.radarTopicQuery}
              onRadarTopicQueryChange={(q) => dispatch(setRadarTopicQuery(q))}
              regionCode={videoState.regionCode}
              onRegionCodeChange={handleRegionChange}
              onScanRadar={() => handleScanRadar()}
              selectedTopic={videoState.selectedTopic}
              onSelectTopic={(topic) => dispatch(setSelectedTopic(topic))}
              quickTopics={QUICK_TOPICS}
              timeframe={videoState.timeframe}
              onTimeframeChange={(tf) => dispatch(setTimeframe(tf))}
              minVph={videoState.minVph}
              onMinVphChange={(vph) => dispatch(setMinVph(vph))}
              minOutlier={videoState.minOutlier}
              onMinOutlierChange={(outlier) => dispatch(setMinOutlier(outlier))}
              maxSubs={videoState.maxSubs}
              onMaxSubsChange={(subs) => dispatch(setMaxSubs(subs))}
              videoType={videoState.videoType}
              onVideoTypeChange={(vt) => dispatch(setVideoType(vt))}
              sortBy={videoState.sortBy}
              onSortByChange={(sb) => dispatch(setSortBy(sb))}
              filteredCount={filteredVideos.length}
              hasActiveFilters={hasActiveFilters}
              onResetFilters={() => dispatch(resetFilters())}
              viewMode={videoState.viewMode}
              onViewModeChange={(vm) => dispatch(setViewMode(vm))}
            />

            {/* Results: Loading, Grid, Table, or Empty State */}
            {videoState.isLoading ? (
              <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-16 text-center space-y-4 shadow-sm dark:shadow-none">
                <Loader2 className="w-10 h-10 text-cyan-600 dark:text-cyan-400 animate-spin mx-auto" />
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  রিয়েল ইউটিউব ভিডিও ডেটা ফেচ করা হচ্ছে...
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
                  ইউটিউব থাম্বনেইল, চ্যানেল ইনফো এবং VPH স্পিড লোড হচ্ছে, অনুগ্রহ করে অপেক্ষা করুন।
                </p>
              </div>
            ) : filteredVideos.length === 0 ? (
              <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3 shadow-sm dark:shadow-none">
                <AlertCircle className="w-12 h-12 text-slate-600 dark:text-slate-400 mx-auto" />
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  কোনো ভিডিও পাওয়া যায়নি!
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                  আপনার বর্তমান ফিল্টার বা VPH/Outlier রেঞ্জের সাথে মিলছে না। নিচের বাটনে ক্লিক করে ফিল্টার রিসেট করুন অথবা সার্চ বারে যেকোনো ইউটিউব ভিডিওর লিঙ্ক পেস্ট করুন।
                </p>
                <button
                  type="button"
                  onClick={() => dispatch(resetFilters())}
                  className="px-4 py-2 rounded-xl bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950 font-semibold text-xs hover:bg-cyan-700 dark:hover:bg-cyan-400 transition-all cursor-pointer shadow-xs"
                >
                  ফিল্টার রিসেট করুন
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {videoState.viewMode === 'GRID' ? (
                  <VideoGrid
                    videos={displayedVideos}
                    savedVideos={videoState.savedVideos}
                    onToggleSave={handleToggleSave}
                    onSelectVideo={(video) => dispatch(setSelectedVideo(video))}
                  />
                ) : (
                  <VideoTable
                    videos={displayedVideos}
                    onSelectVideo={(video) => dispatch(setSelectedVideo(video))}
                  />
                )}

                {/* Pagination / Load More Bar */}
                {filteredVideos.length > displayedVideos.length && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-md dark:shadow-xl">
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      প্রদর্শিত হচ্ছে <strong className="text-slate-900 dark:text-white font-mono">{displayedVideos.length.toLocaleString()}</strong> টি / মোট <strong className="text-cyan-700 dark:text-cyan-400 font-mono">{filteredVideos.length.toLocaleString()}</strong> টি ভাইরাল ভিডিও
                    </div>

                    <div className="flex items-center gap-3 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => dispatch(loadMoreVideos(24))}
                        className="flex-1 sm:flex-initial px-6 py-2.5 rounded-xl bg-linear-to-r from-cyan-600 to-blue-600 text-white dark:from-cyan-500 dark:to-blue-600 dark:text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-cyan-500/20 cursor-pointer hover:brightness-105"
                      >
                        <ChevronDown className="w-4 h-4" />
                        <span>আরও ২৪টি ভিডিও লোড করুন (Load More)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => dispatch(showAllVideos(filteredVideos.length))}
                        className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 font-medium text-xs transition-colors cursor-pointer border border-slate-200 dark:border-slate-700/60"
                      >
                        সবগুলো দেখুন ({filteredVideos.length})
                      </button>
                    </div>
                  </div>
                )}

                {filteredVideos.length > 24 && displayedVideos.length >= filteredVideos.length && (
                  <div className="text-center py-4 text-xs text-slate-600 dark:text-slate-400 font-mono">
                    ✓ সব {filteredVideos.length.toLocaleString()}টি ভাইরাল ভিডিও সফলভাবে প্রদর্শিত হয়েছে
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </>
    )}
  </main>

      {/* Video Deep-Dive Modal Drawer */}
      {videoState.selectedVideo && (
        <VideoModal
          video={videoState.selectedVideo}
          onClose={() => dispatch(setSelectedVideo(null))}
        />
      )}

      {/* YouTube API / BBT Secret Code Connection Modal */}
      <ApiKeyModal
        isOpen={videoState.isApiModalOpen}
        onClose={() => dispatch(setIsApiModalOpen(false))}
        apiKey={videoState.apiKey}
        onApiKeyChange={(key) => dispatch(setApiKey(key))}
        isLoadingLive={videoState.isLoadingLive}
        apiError={videoState.apiError || ''}
        isLiveMode={videoState.isLiveMode}
        onFetch={() => {
          handleFetchVideos();
          handleRefreshTrending();
        }}
        onClearKey={() => dispatch(clearApiKey())}
      />
    </div>
  );
}
