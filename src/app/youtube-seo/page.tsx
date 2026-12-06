'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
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
  ChevronDown,
  AlertCircle,
  Lock,
  LogIn,
  MessageCircle,
  Send,
  Menu,
} from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { toggleVideoInStorage, getSavedVideoIds, SAVED_VIDEOS_EVENT } from '@/utils/savedVideos';
import {
  hydrateAuthThunk,
  fetchUserPermissionsThunk,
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
  setSavedVideos,
  fetchSavedVideosThunk,
  setSelectedVideo,
  fetchVideosThunk,
  setSelectedKeywordRegion,
  clearSearchedKeywordMetrics,
  hydrateApiKeyFromStorage,
  setRegionCode,
  setRadarTopicQuery,
  selectFilteredVideos,
  selectDisplayedVideos,
  selectHasActiveFilters,
  selectKpiStats,
  selectTrendingKeywords,
  selectTrendingLoading,
  selectSelectedKeywordRegion,
  selectSearchedKeywordMetrics,
  selectRelatedKeywords,
  selectIsAnalyzingKeyword,
} from '@/store/slices/videoSlice';
import { isValidSessionProof } from '@/services/tokenAuth';
import { fetchActiveAds } from '@/services/adsApi';
import { fetchAppSettings } from '@/utils/appSettings';
import type { AdItem, TrendingKeywordItem, TrendingKeywordRegionFilter } from '@/types';

import { Navbar } from '@/components/layout/Navbar';
import { AdSlot } from '@/components/ads/AdSlot';
import {
  KpiStatsBar,
  FilterBar,
  VideoGrid,
  VideoGridSkeleton,
  VideoTable,
  VideoModal,
  KeywordSeoOverviewCard,
} from '@/components/dashboard';
import {
  ViralTagGenerator,
  TitleSeoScoreChecker,
  AiContentStudio,
} from '@/components/seo';

type YouTubeSeoTab = 'trending' | 'research' | 'videos' | 'ai-content' | 'tags' | 'title';

interface SeoFeatureItem {
  id: YouTubeSeoTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  iconClass: string;
  requiresAuth: boolean;
  isGradientActive?: boolean;
}

const SEO_FEATURES: SeoFeatureItem[] = [
  {
    id: 'trending',
    label: 'Trending Keywords',
    icon: Flame,
    iconClass: 'text-rose-500 fill-rose-500/20',
    requiresAuth: true,
  },
  {
    id: 'research',
    label: 'Keyword Research',
    icon: Search,
    iconClass: 'text-rose-500',
    requiresAuth: true,
  },
  {
    id: 'videos',
    label: 'Viral Video Radar',
    icon: Radio,
    iconClass: 'text-rose-500',
    requiresAuth: true,
  },
  {
    id: 'ai-content',
    label: 'Content Studio',
    icon: Sparkles,
    iconClass: 'text-amber-500',
    requiresAuth: true,
    isGradientActive: true,
  },
  {
    id: 'tags',
    label: 'Viral Tag Generator',
    icon: Tag,
    iconClass: 'text-amber-500',
    requiresAuth: false,
  },
  {
    id: 'title',
    label: 'Title & SEO Checker',
    icon: Zap,
    iconClass: 'text-amber-500',
    requiresAuth: false,
  },
];

export default function YouTubeSeoPage(): React.JSX.Element {
  const router = useRouter();
  const dispatch = useAppDispatch();

  // Auth State
  const { user, isAuthenticated, loading: authLoading, isHydrated, hasYoutubeAccess } = useAppSelector(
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
  const searchedKeywordMetrics = useAppSelector(selectSearchedKeywordMetrics);
  const relatedKeywords = useAppSelector(selectRelatedKeywords);
  const isAnalyzingKeyword = useAppSelector(selectIsAnalyzingKeyword);

  // Local State
  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<YouTubeSeoTab>('trending');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  // কন্টেন্ট ক্রিয়েটর (Content Creator) Pre-fill Topic & Niche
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

  // Dynamic Settings (WhatsApp & Telegram Admin Links from MongoDB)
  const [settings, setSettings] = useState<{ whatsappUrl: string; telegramUrl: string }>({
    whatsappUrl: '',
    telegramUrl: '',
  });
  const [ads, setAds] = useState<AdItem[]>([]);

  // Tab 2 (Custom Keyword Research) Input
  const [customKeywordInput, setCustomKeywordInput] = useState<string>('');
  const [copiedRelatedKeyword, setCopiedRelatedKeyword] = useState<string | null>(null);
  const initialParallelFetchedRef = useRef<boolean>(false);
  const userChangedTabRef = useRef<boolean>(false);

  const isAuthReady = isMounted && isHydrated && !authLoading;
  const isAuthorizedSession = Boolean(
    isAuthReady && isAuthenticated && isValidSessionProof(user)
  );
  const isGuestLockVisible = isAuthReady && !isAuthorizedSession;

  const handleSelectTab = (tab: YouTubeSeoTab) => {
    userChangedTabRef.current = true;
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  const activeFeature = useMemo(
    () => SEO_FEATURES.find((item) => item.id === activeTab) || SEO_FEATURES[0],
    [activeTab]
  );
  const ActiveFeatureIcon = activeFeature.icon;

  // Outside click & Escape key listener for mobile hamburger drawer
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
        setIsMobileMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  // 1. Initial Client Hydration & API Key hydration (synchronous, non-blocking)
  useEffect(() => {
    setIsMounted(true);
    dispatch(hydrateAuthThunk());
    dispatch(hydrateApiKeyFromStorage());
  }, [dispatch]);

  // 1a. Fetch active ads for public SEO tool tabs (Viral Tag Generator & Title & SEO Checker)
  useEffect(() => {
    const controller = new AbortController();
    void fetchActiveAds(controller.signal).then((items) => {
      if (!controller.signal.aborted) {
        setAds(items);
      }
    });
    return () => {
      controller.abort();
    };
  }, []);

  // 1b. Smart default tab for guests: default to free Viral Tag Generator on initial load
  useEffect(() => {
    if (isAuthReady && !isAuthorizedSession && !userChangedTabRef.current) {
      setActiveTab('tags');
    }
  }, [isAuthReady, isAuthorizedSession]);

  // 2. Parallel Initial Data Fetching ONLY for authenticated users
  useEffect(() => {
    if (!isAuthorizedSession || !user?.uid) {
      initialParallelFetchedRef.current = false;
      return;
    }
    if (initialParallelFetchedRef.current) return;
    initialParallelFetchedRef.current = true;

    let isSubscribed = true;

    const tasks: Promise<unknown>[] = [
      fetchAppSettings().then((data) => {
        if (isSubscribed) {
          setSettings(data);
        }
      }),
      dispatch(fetchUserPermissionsThunk()),
      dispatch(fetchSavedVideosThunk()),
    ];

    if (hasYoutubeAccess) {
      if (trendingKeywords.length === 0) {
        tasks.push(dispatch(fetchTrendingKeywordsThunk({ region: activeRegion })));
      }
      if (videoState.videos.length === 0) {
        tasks.push(dispatch(fetchVideosThunk()));
      }
    }

    void Promise.allSettled(tasks);

    return () => {
      isSubscribed = false;
    };
  }, [
    isAuthorizedSession,
    user?.uid,
    hasYoutubeAccess,
    trendingKeywords.length,
    videoState.videos.length,
    activeRegion,
    dispatch,
  ]);

  // 2b. Sync Saved Videos in real-time across tabs and modals (authenticated users only)
  useEffect(() => {
    if (!isAuthorizedSession || !user?.uid) return;
    const handleSavedUpdated = () => {
      dispatch(setSavedVideos(getSavedVideoIds(user.uid)));
    };
    window.addEventListener(SAVED_VIDEOS_EVENT, handleSavedUpdated);
    return () => {
      window.removeEventListener(SAVED_VIDEOS_EVENT, handleSavedUpdated);
    };
  }, [isAuthorizedSession, user?.uid, dispatch]);

  // 3. Real-Time Token Security Heartbeat (20s) ONLY when an active authenticated session exists
  useEffect(() => {
    if (!isAuthorizedSession || !user) return;
    const heartbeatTimer = setInterval(() => {
      void dispatch(verifySessionThunk());
    }, 20000);
    return () => clearInterval(heartbeatTimer);
  }, [isAuthorizedSession, user, dispatch]);

  // 4. Auto-fetch real data when switching tabs or when YouTube access activates
  useEffect(() => {
    if (!isAuthorizedSession || !hasYoutubeAccess) return;

    if (activeTab === 'trending' && trendingKeywords.length === 0 && !isTrendingLoading) {
      void dispatch(fetchTrendingKeywordsThunk({ region: activeRegion }));
    } else if (activeTab === 'videos' && videoState.videos.length === 0 && !videoState.isLoading) {
      void dispatch(fetchVideosThunk());
    }
  }, [
    activeTab,
    isAuthorizedSession,
    hasYoutubeAccess,
    trendingKeywords.length,
    isTrendingLoading,
    videoState.videos.length,
    videoState.isLoading,
    activeRegion,
    dispatch,
  ]);

  // Filtered Trending Keywords for Tab 1
  const filteredTrendingKeywords = useMemo(() => {
    const matched = trendingKeywords.filter((item) => {
      // Region Filter
      if (activeRegion !== 'ALL' && item.region !== activeRegion) {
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
  }, [trendingKeywords, activeRegion, onlyLowCompetition, radarSearchText]);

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
        ? `Copied ${selectedKeywords.length} keywords as tags!`
        : `Copied ${selectedKeywords.length} hashtags!`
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

  const handleToggleSave = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const videoObj =
      displayedVideos.find((v) => v.id === id) ||
      filteredVideos.find((v) => v.id === id) ||
      videoState.videos.find((v) => v.id === id);

    // Optimistically update Redux state
    dispatch(toggleSaveVideo({ id, userUid: user?.uid }));
    // Persist directly to database via API route
    await toggleVideoInStorage(videoObj || { id }, user?.uid);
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

  return (
    <div className="min-h-screen bg-slate-100/80 dark:bg-[#070A11] text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-250 overflow-x-hidden">
      {/* 1. Global Navigation Bar rendered immediately */}
      <Navbar onLogout={handleLogout} />

      {/* 2a. Mobile (< lg) Backdrop Overlay for Hamburger Drawer */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-30 bg-black/50 backdrop-blur-xs transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* 2b. Mobile (< lg) Sticky Header + Hamburger Menu Drawer */}
      <div className="lg:hidden sticky top-14 sm:top-16 z-40 mt-14 sm:mt-16 px-3 sm:px-6 pt-3 pb-1">
        <div ref={mobileMenuRef} className="relative max-w-7xl mx-auto">
          <div className="flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl border bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-xs">
            {/* Left Side: YouTube SEO Studio + PRO Suite + Active Tool */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-black text-slate-900 dark:text-white truncate">
                  YouTube SEO Studio
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-linear-to-r from-cyan-500/20 to-blue-500/20 text-cyan-800 dark:text-cyan-300 border border-cyan-500/30 shrink-0">
                  <Sparkles className="w-2.5 h-2.5 text-amber-500" /> PRO Suite
                </span>
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 truncate">
                <ActiveFeatureIcon className={`w-3.5 h-3.5 shrink-0 ${activeFeature.iconClass}`} />
                <span className="truncate">{activeFeature.label}</span>
              </div>
            </div>

            {/* Right Side: Touch-Friendly Hamburger Button */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-expanded={isMobileMenuOpen}
              aria-controls="youtube-seo-mobile-menu"
              aria-label="Toggle YouTube SEO PRO menu"
              className={`min-h-[42px] min-w-[42px] rounded-xl flex items-center justify-center border transition-all cursor-pointer active:scale-95 shrink-0 ${
                isMobileMenuOpen
                  ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-700 dark:text-cyan-300'
                  : 'bg-slate-100 hover:bg-slate-200/80 border-slate-200 text-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-700/80 dark:text-slate-200'
              }`}
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>

          {/* Mobile Hamburger Menu Drawer */}
          {isMobileMenuOpen && (
            <nav
              id="youtube-seo-mobile-menu"
              aria-label="YouTube SEO PRO features"
              className="absolute left-0 right-0 top-full mt-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-2xl p-2 space-y-1.5 z-40 max-h-[calc(100vh-10rem)] overflow-y-auto animate-fadeIn ring-1 ring-slate-900/5 dark:ring-white/5"
            >
              {SEO_FEATURES.map((feature) => {
                const FeatureIcon = feature.icon;
                const isActive = activeTab === feature.id;
                const isLocked = isGuestLockVisible && feature.requiresAuth;

                return (
                  <button
                    key={feature.id}
                    type="button"
                    onClick={() => handleSelectTab(feature.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 text-sm transition-all cursor-pointer text-left ${
                      isActive
                        ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30 font-semibold'
                        : 'bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-200 border-transparent font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <FeatureIcon className={`w-4 h-4 shrink-0 ${feature.iconClass}`} />
                      <span className="truncate">{feature.label}</span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {isLocked && (
                        <Lock
                          className={`w-4 h-4 shrink-0 ${
                            isActive
                              ? 'text-cyan-700 dark:text-cyan-300'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        />
                      )}
                      {isActive && !isLocked && (
                        <Check className="w-4 h-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
                      )}
                    </div>
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </div>

      {/* 2c. Desktop (lg+) Sub-Header: Title, Access Status & Tab Switcher */}
      <div className="hidden lg:block border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md sticky top-16 z-30 transition-colors mt-16">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 space-y-2.5">
          {/* Top Row: Workspace Brand / Breadcrumb */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate">
                YouTube SEO Studio
              </span>
              <span className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-extrabold uppercase px-1.5 sm:px-2 py-0.5 rounded-full bg-linear-to-r from-cyan-500/20 to-blue-500/20 text-cyan-800 dark:text-cyan-300 border border-cyan-500/30 shrink-0">
                <Sparkles className="w-2.5 h-2.5 text-amber-500" /> PRO Suite
              </span>
            </div>
          </div>

          {/* Desktop Tab Switcher Pills */}
          <div className="flex overflow-x-auto no-scrollbar snap-x gap-1.5 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-xs font-bold w-full">
            {SEO_FEATURES.map((feature) => {
              const FeatureIcon = feature.icon;
              const isActive = activeTab === feature.id;
              const isLocked = isGuestLockVisible && feature.requiresAuth;

              return (
                <button
                  key={feature.id}
                  type="button"
                  onClick={() => handleSelectTab(feature.id)}
                  className={`shrink-0 whitespace-nowrap snap-start px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                    isActive
                      ? feature.isGradientActive
                        ? 'bg-linear-to-r from-purple-600 to-pink-600 text-white shadow-sm font-bold'
                        : 'bg-white text-slate-950 shadow-sm dark:bg-cyan-500 dark:text-slate-950 font-bold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  <FeatureIcon className={`w-3.5 h-3.5 ${feature.iconClass}`} />
                  <span>{feature.label}</span>
                  {isLocked && (
                    <Lock
                      className={`w-3 h-3 shrink-0 ${
                        isActive
                          ? feature.isGradientActive
                            ? 'text-white/90'
                            : 'text-slate-700'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Main Workspace Container */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-8 flex-1 w-full space-y-4 sm:space-y-6">
        {!isAuthReady ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-32 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60" />
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((idx) => (
                <div
                  key={idx}
                  className="h-20 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60"
                />
              ))}
            </div>
          </div>
        ) : activeTab === 'tags' ? (
          <div className="space-y-6 animate-fadeIn">
            <AdSlot placement="tag_generator_top" ads={ads} />
            <ViralTagGenerator
              onNavigateToDashboard={
                isAuthorizedSession ? (keyword) => handleFilterVideosInTab(keyword) : undefined
              }
            />
            <AdSlot placement="tag_generator_bottom" ads={ads} />
          </div>
        ) : activeTab === 'title' ? (
          <div className="space-y-6 animate-fadeIn">
            <AdSlot placement="seo_checker_top" ads={ads} />
            <TitleSeoScoreChecker />
            <AdSlot placement="seo_checker_bottom" ads={ads} />
          </div>
        ) : !isAuthorizedSession ? (
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E131F] p-8 sm:p-12 text-center shadow-xl space-y-5 animate-fadeIn max-w-2xl mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-cyan-500/12 border border-cyan-500/30 flex items-center justify-center text-cyan-600 dark:text-cyan-400 mx-auto">
              <Lock className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                <Lock className="w-3.5 h-3.5" />
                <span>Login Required</span>
              </div>
              <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                Login Required to Unlock This Feature
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                This tool requires an active subscription session. Sign in to unlock Trending Keywords, Keyword Research, Viral Video Radar, and AI Content Studio — or use our free Viral Tag Generator and Title &amp; SEO Checker anytime.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                href="/login?redirect=/youtube-seo"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-linear-to-r from-cyan-600 to-blue-600 hover:brightness-110 text-white dark:from-cyan-500 dark:to-blue-500 dark:text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-cyan-500/25 transition-all active:scale-98"
              >
                <LogIn className="w-4 h-4" />
                <span>Login to Unlock</span>
              </Link>
              <button
                type="button"
                onClick={() => handleSelectTab('tags')}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs sm:text-sm transition-colors cursor-pointer"
              >
                <Tag className="w-4 h-4 text-amber-500" />
                <span>Use Free Tag Generator</span>
              </button>
            </div>
          </div>
        ) : activeTab === 'ai-content' ? (
          <AiContentStudio
            initialTopic={aiStudioTopic}
            initialNiche={aiStudioNiche}
            onClearInitialTopic={() => {
              setAiStudioTopic('');
              setAiStudioNiche('');
            }}
            whatsappUrl={settings.whatsappUrl}
            telegramUrl={settings.telegramUrl}
          />
        ) : !hasYoutubeAccess ? (
          <div className="rounded-3xl border border-amber-500/30 bg-white dark:bg-[#0E131F] p-8 sm:p-12 text-center shadow-xl space-y-4 animate-fadeIn">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 mx-auto">
              <Lock className="w-8 h-8 text-amber-500" />
            </div>
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>🔒 Access Restricted</span>
              </div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                This premium feature is not active on your account
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                Authorized access is required to use this tool. Please contact an administrator to enable this feature.
              </p>
            </div>

            {/* Dynamic Admin Contact Buttons */}
            {(settings.whatsappUrl || settings.telegramUrl) && (
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {settings.whatsappUrl && (
                  <a
                    href={settings.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-emerald-600/25 transition-all hover:scale-102 active:scale-98 cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Contact on WhatsApp</span>
                  </a>
                )}
                {settings.telegramUrl && (
                  <a
                    href={settings.telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-linear-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-sky-600/25 transition-all hover:scale-102 active:scale-98 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Contact on Telegram</span>
                  </a>
                )}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* ========================================================================= */}
            {/* TAB 1:  Live Trending Keywords Radar                                    */}
            {/* ========================================================================= */}
            {activeTab === 'trending' && (
              <div className="space-y-6 animate-fadeIn">
            {/* Header Card */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E131F]/80 p-5 sm:p-6 shadow-xs">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    
                    <div>
                      <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                        Live YouTube Trending Keyword Radar
                      </h2>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Discover high-velocity topics and keywords surging right now across Bangladesh and global YouTube
                      </p>
                    </div>
                  </div>
                </div>

                {/* Region Filter Buttons & Refresh */}
                <div className="flex flex-nowrap items-center gap-1.5 sm:gap-2 w-full lg:w-auto">
                  <div className="flex-1 lg:flex-initial min-w-0 flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    {(['ALL', 'BD', 'GLOBAL'] as TrendingKeywordRegionFilter[]).map((region) => (
                      <button
                        key={region}
                        type="button"
                        onClick={() => {
                          dispatch(setSelectedKeywordRegion(region));
                          dispatch(fetchTrendingKeywordsThunk({ region }));
                        }}
                        className={`flex-1 lg:flex-initial whitespace-nowrap px-2 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                          activeRegion === region
                            ? 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950 font-bold shadow-xs'
                            : 'text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                        }`}
                      >
                        {region === 'ALL' && (
                          <>
                            <span className="sm:hidden">All (Global &amp; BD)</span>
                            <span className="hidden sm:inline">All (Global &amp; BD)</span>
                          </>
                        )}
                        {region === 'BD' && (
                          <>
                            <span className="sm:hidden">Bangladesh (BD)</span>
                            <span className="hidden sm:inline">Bangladesh (BD)</span>
                          </>
                        )}
                        {region === 'GLOBAL' && 'Global'}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleRefreshTrending}
                    disabled={isTrendingLoading}
                    aria-label="Reload keywords"
                    className="shrink-0 h-9 w-9 sm:h-10 sm:w-10 flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                    title="Reload keywords"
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
                    placeholder="Search trending keywords..."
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
                  <span>Easy Rank (Low Competition)</span>
                </button>
              </div>
            </div>

            {/* Bulk Selection Actions Bar */}
            {selectedIds.size > 0 && (
              <div className="rounded-xl p-3 bg-linear-to-r from-cyan-500/15 via-blue-500/15 to-indigo-500/15 border border-cyan-500/30 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 animate-fadeIn">
                <div className="flex items-center gap-2 text-xs font-bold text-cyan-800 dark:text-cyan-200">
                  <CheckSquare className="w-4 h-4 text-cyan-500 shrink-0" />
                  <span>{selectedIds.size} keywords selected</span>
                </div>

                <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                  <button
                    type="button"
                    onClick={() => handleCopySelected('comma')}
                    className="flex-1 sm:flex-initial px-3 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-95 min-h-[40px] sm:min-h-0"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Tags (Comma Separated)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopySelected('hashtag')}
                    className="flex-1 sm:flex-initial px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-700 dark:hover:bg-slate-600 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-95 min-h-[40px] sm:min-h-0"
                  >
                    <Hash className="w-3.5 h-3.5" />
                    <span>Copy Hashtags</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedIds(new Set())}
                    className="p-2 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer text-xs flex items-center justify-center min-w-[36px] min-h-[36px]"
                    title="Clear selection"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Notification message */}
            {copyFeedback && (
              <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fadeIn">
                <Check className="w-4 h-4 shrink-0" />
                <span>{copyFeedback}</span>
              </div>
            )}

            {/* Trending Keywords Display: Skeleton, Mobile Cards & Desktop Table */}
            {isTrendingLoading && filteredTrendingKeywords.length === 0 ? (
              <div className="space-y-3 animate-pulse">
                {[1, 2, 3, 4, 5, 6].map((idx) => (
                  <div
                    key={idx}
                    className="h-20 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E131F]/80 p-4 flex items-center justify-between gap-4"
                  >
                    <div className="space-y-2 flex-1">
                      <div className="h-4 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
                      <div className="h-3 w-1/4 rounded bg-slate-100 dark:bg-slate-800/70" />
                    </div>
                    <div className="h-8 w-28 rounded-xl bg-slate-200 dark:bg-slate-800 shrink-0" />
                  </div>
                ))}
              </div>
            ) : filteredTrendingKeywords.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E131F] p-8 text-center text-slate-600 dark:text-slate-400">
                <p className="text-sm font-semibold">No trending keywords found</p>
                <p className="text-xs mt-1">Try choosing another region or adjusting your search filters.</p>
              </div>
            ) : (
              <>
                {/* 1. Mobile Card View (md:hidden) */}
                <div className="md:hidden space-y-4">
                  {filteredTrendingKeywords.map((item: TrendingKeywordItem, idx: number) => {
                    const isSelected = selectedIds.has(item.id);
                    const isBreakout = item.velocity === 'Breakout';
                    const volumeParts = (item.searchVolume || '').includes('/')
                      ? item.searchVolume.split('/')
                      : [item.searchVolume || 'N/A', 'day'];
                    const volValue = volumeParts[0];
                    const volUnit = `/${volumeParts[1]}`;

                    return (
                      <div
                        key={`${item.id}-${idx}-mobile`}
                        className={`rounded-2xl p-4 sm:p-5 space-y-4 transition-all duration-150 ${
                          isSelected
                            ? 'border-cyan-500/70 ring-1 ring-cyan-500/30 bg-white dark:bg-[#0B1221] shadow-md'
                            : 'border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#0B1221] shadow-sm dark:shadow-lg'
                        }`}
                      >
                        {/* Row 1 — Top Metadata Bar */}
                        <div className="flex items-center justify-between">
                          {/* Left Group */}
                          <div className="flex items-center gap-2">
                            {/* Rounded Selection Checkbox */}
                            <button
                              type="button"
                              onClick={() => handleToggleSelect(item.id)}
                              className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                                isSelected
                                  ? 'border-cyan-500 bg-cyan-50 text-cyan-600 dark:bg-cyan-950/50 dark:border-cyan-500 dark:text-cyan-400'
                                  : 'border-slate-300 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/80 text-transparent hover:border-slate-400 dark:hover:border-slate-600'
                              }`}
                              aria-label={isSelected ? 'Deselect keyword' : 'Select keyword'}
                            >
                              {isSelected ? (
                                <Check className="w-4 h-4 stroke-[2.5]" />
                              ) : null}
                            </button>

                            {/* Rank Pill Badge */}
                            <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-cyan-50 text-cyan-700 border border-cyan-200 dark:bg-slate-800/90 dark:text-cyan-400 dark:border-slate-700/80 font-mono">
                              #{idx + 1}
                            </span>

                            {/* Region Pill Badge */}
                            <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700/70">
                              {item.region || 'BD'}
                            </span>
                          </div>

                          {/* Right Group: Dedicated square Copy button */}
                          <button
                            type="button"
                            onClick={() => handleCopySingleKeyword(item.keyword, item.id)}
                            className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors cursor-pointer ${
                              copiedSingleId === item.id
                                ? 'border-emerald-500/50 bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:border-emerald-500/60 dark:text-emerald-400'
                                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700/80 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-800'
                            }`}
                            title="Copy keyword"
                            aria-label="Copy keyword"
                          >
                            {copiedSingleId === item.id ? (
                              <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 stroke-3" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>

                        {/* Row 2 — Keyword Title & Status Pills */}
                        <div className="space-y-2.5">
                          <h3 className="text-lg font-bold leading-snug text-slate-950 dark:text-white break-words">
                            {item.keyword}
                          </h3>

                          <div className="flex items-center gap-2 flex-wrap">
                            {/* Breakout / Velocity Pill */}
                            <span className="bg-linear-to-r from-amber-500 to-orange-500 text-white text-[11px] font-extrabold uppercase tracking-wide px-3 py-1 rounded-full inline-flex items-center gap-1 shadow-xs">
                              <Flame className="w-3.5 h-3.5 fill-current shrink-0" />
                              <span>{isBreakout ? 'BREAKOUT' : item.velocity ? item.velocity.toUpperCase() : 'HOT'}</span>
                            </span>

                            {/* Category / Status Pill */}
                            <span className="bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800/90 dark:text-slate-300 dark:border-slate-700/80 text-xs font-medium px-3 py-1 rounded-full">
                              {item.category || 'Trending'}
                            </span>
                          </div>
                        </div>

                        {/* Row 3 — 2-Column Stat Cards */}
                        <div className="grid grid-cols-2 gap-3">
                          {/* Left Box — Search Volume */}
                          <div className="rounded-xl p-3.5 bg-slate-50 border border-slate-200/80 dark:bg-[#0F172A]/90 dark:border-slate-800 flex flex-col justify-between overflow-hidden relative">
                            <div>
                              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block">
                                Search Volume
                              </span>
                              <div className="mt-2.5 flex items-baseline gap-1">
                                <span className="text-xl font-extrabold text-slate-950 dark:text-white font-mono">
                                  {volValue}
                                </span>
                                <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                                  {volUnit}
                                </span>
                              </div>
                            </div>

                            {/* Bottom Sparkline SVG */}
                            <div className="mt-3 -mx-3.5 -mb-3.5 h-10 w-[calc(100%+1.75rem)] overflow-hidden">
                              <svg className="w-full h-full" viewBox="0 0 100 40" preserveAspectRatio="none">
                                <defs>
                                  <linearGradient id={`sparkGrad-${item.id}-${idx}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.4" />
                                    <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.0" />
                                  </linearGradient>
                                </defs>
                                <path
                                  d="M0,35 Q20,32 40,22 T70,16 T100,6 L100,40 L0,40 Z"
                                  fill={`url(#sparkGrad-${item.id}-${idx})`}
                                />
                                <path
                                  d="M0,35 Q20,32 40,22 T70,16 T100,6"
                                  fill="none"
                                  stroke="#22d3ee"
                                  strokeWidth="2.5"
                                  strokeLinecap="round"
                                />
                              </svg>
                            </div>
                          </div>

                          {/* Right Box — Competition & Viral Score */}
                          <div className="rounded-xl p-3.5 bg-slate-50 border border-slate-200/80 dark:bg-[#0F172A]/90 dark:border-slate-800 flex flex-col justify-between">
                            <div>
                              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block">
                                Competition &amp; Score
                              </span>

                              {/* Middle Badge + Growth Row */}
                              <div className="mt-2 flex items-center gap-2 flex-wrap">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                                    item.competition === 'Low'
                                      ? 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-400'
                                      : item.competition === 'Medium'
                                      ? 'bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-400'
                                      : 'bg-rose-500/15 text-rose-700 border-rose-500/30 dark:text-rose-400'
                                  }`}
                                >
                                  {item.competition === 'Low'
                                    ? 'Low'
                                    : item.competition === 'Medium'
                                    ? 'Medium'
                                    : 'High'}
                                </span>
                                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                                  {item.growth.startsWith('+') ? item.growth : `+${item.growth}`}
                                </span>
                              </div>

                              {/* Score Row */}
                              <div className="mt-2.5 flex items-baseline gap-1.5">
                                <span className="text-xl font-extrabold text-amber-600 dark:text-amber-400 font-mono">
                                  ({item.viralPotentialScore})
                                </span>
                                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                                  Viral Score
                                </span>
                              </div>
                            </div>

                            {/* Bottom Gradient Progress Bar */}
                            <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-linear-to-r from-amber-400 via-emerald-400 to-cyan-400"
                                style={{
                                  width: `${Math.min(100, Math.max(5, item.viralPotentialScore))}%`,
                                }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Row 4 — Full-Width Stacked Action Buttons */}
                        <div className="space-y-2.5 pt-1">
                          {/* Primary Button */}
                          <button
                            type="button"
                            onClick={() => handleJumpToAiStudio(item.keyword, item.category)}
                            className="w-full min-h-[46px] rounded-xl bg-linear-to-r from-cyan-400 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-cyan-500/15 transition-all cursor-pointer"
                            title="Generate AI script & titles for this keyword"
                          >
                            <Sparkles className="w-4 h-4 text-amber-200 shrink-0" />
                            <span>Create Content</span>
                          </button>

                          {/* Secondary Button */}
                          <button
                            type="button"
                            onClick={() => handleFilterVideosInTab(item.keyword)}
                            className="w-full min-h-[46px] rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 dark:bg-[#0F172A] dark:hover:bg-slate-800/90 dark:border-slate-800 dark:text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                            title="Watch viral videos for this keyword"
                          >
                            <Radio className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                            <span>View Videos</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* 2. Desktop Table View (hidden md:block) */}
                <div className="hidden md:block rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E131F] overflow-hidden shadow-xs">
                  <div className="w-full overflow-x-auto no-scrollbar">
                    <table className="w-full text-left text-xs min-w-[680px]">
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
                          <th className="py-3.5 px-3">Trending Keyword</th>
                          <th className="py-3.5 px-3">Category &amp; Region</th>
                          <th className="py-3.5 px-3">Search Volume</th>
                          <th className="py-3.5 px-3">Growth Trend</th>
                          <th className="py-3.5 px-3">Competition</th>
                          <th className="py-3.5 px-3">Viral Score</th>
                          <th className="py-3.5 pr-4 pl-3 text-right">Actions</th>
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
                                  <div className="flex items-center gap-3">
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
                                  
                                {/* 1-Click Copy Tag */}
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleCopySingleKeyword(item.keyword, item.id)
                                      }
                                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white transition-all cursor-pointer"
                                      title="Copy tag"
                                    >
                                      {copiedSingleId === item.id ? (
                                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-500" />
                                      ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                              
                                  </div>
                                </td>

                                {/* Category & Region */}
                                <td className="py-3.5 px-3">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 text-[11px] font-semibold">
                                      {item.category}
                                    </span>
                                    <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                                      {item.region === 'BD' ? 'BD' : 'Global'}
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
                                    {item.competition === 'Low' && 'Low (Easy Rank)'}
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
                                  <div className="flex items-center justify-end gap-2">
                                    {/* 1-Click কন্টেন্ট ক্রিয়েটর shortcut button */}
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleJumpToAiStudio(item.keyword, item.category)
                                      }
                                      className="px-2.5 py-1.5 rounded-lg bg-linear-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs active:scale-95 shrink-0"
                                      title="Generate AI script & titles for this keyword"
                                    >
                                      <Sparkles className="w-3 h-3 text-amber-300" />
                                      <span>Create Content</span>
                                    </button>

                                    {/* View Videos for this keyword on this page */}
                                    <button
                                      type="button"
                                      onClick={() => handleFilterVideosInTab(item.keyword)}
                                      className="px-2.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-600 dark:hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs active:scale-95"
                                      title="View viral videos for this keyword"
                                    >
                                      <Video className="w-3 h-3" />
                                      <span className="hidden sm:inline">View Videos</span>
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
              </>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2:  Custom Keyword Search & Analyzer                                */}
        {/* ========================================================================= */}
        {activeTab === 'research' && (
          <div className="space-y-6 animate-fadeIn">
            {/* Search Input Box Card */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E131F]/80 p-5 sm:p-6 shadow-xs">
              <div className="flex items-center gap-2.5 mb-3">
                
                <div>
                  <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                    Keyword Search &amp; Live SEO Analyzer
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Enter any topic in any language to pull live YouTube search metrics and opportunities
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
                    placeholder="Enter any keyword (e.g., Video Editing, AI Tools, Tech Review)..."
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
                  className="w-full sm:w-auto min-h-[44px] px-5 py-3 rounded-xl bg-linear-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:brightness-110 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-cyan-500/20 active:scale-95 disabled:opacity-50 shrink-0"
                >
                  {isAnalyzingKeyword ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4" />
                      <span>Analyze Keyword</span>
                    </>
                  )}
                </button>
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
                    <span>Generate Viral Script &amp; Titles for &apos;{searchedKeywordMetrics.keyword}&apos;</span>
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
                      Live YouTube Autocomplete &amp; Related Long-Tail Keywords ({relatedKeywords.length})
                    </h3>
                  </div>
                  <span className="text-[11px] text-slate-600 dark:text-slate-400 font-mono">
                    Direct from YouTube Suggest
                  </span>
                </div>

                {/* 1. Mobile Cards View (md:hidden) */}
                <div className="md:hidden p-3.5 space-y-4">
                  {relatedKeywords.map((item, idx) => {
                    const isBreakout = item.velocity === 'Breakout';
                    const volumeParts = (item.searchVolume || '').includes('/')
                      ? item.searchVolume.split('/')
                      : [item.searchVolume || 'N/A', 'day'];
                    const volValue = volumeParts[0];
                    const volUnit = `/${volumeParts[1]}`;

                    return (
                      <div
                        key={`${item.id}-${idx}-mobile`}
                        className="rounded-2xl p-4 sm:p-5 space-y-4 border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#0B1221] shadow-sm dark:shadow-lg transition-all duration-150"
                      >
                        {/* Row 1 — Top Metadata Bar */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-cyan-50 text-cyan-700 border border-cyan-200 dark:bg-slate-800/90 dark:text-cyan-400 dark:border-slate-700/80 font-mono">
                              #{idx + 1}
                            </span>
                            <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700/70">
                              {item.region || 'BD'}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleCopyRelatedTag(item.keyword)}
                            className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors cursor-pointer ${
                              copiedRelatedKeyword === item.keyword
                                ? 'border-emerald-500/50 bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:border-emerald-500/60 dark:text-emerald-400'
                                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700/80 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-800'
                            }`}
                            title="Copy tag"
                            aria-label="Copy keyword tag"
                          >
                            {copiedRelatedKeyword === item.keyword ? (
                              <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 stroke-3" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>

                        {/* Row 2 — Keyword Title & Status Pills */}
                        <div className="space-y-2.5">
                          <h4 className="text-lg font-bold leading-snug text-slate-950 dark:text-white break-words">
                            {item.keyword}
                          </h4>

                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="bg-linear-to-r from-amber-500 to-orange-500 text-white text-[11px] font-extrabold uppercase tracking-wide px-3 py-1 rounded-full inline-flex items-center gap-1 shadow-xs">
                              <Flame className="w-3.5 h-3.5 fill-current shrink-0" />
                              <span>{isBreakout ? 'BREAKOUT' : item.velocity ? item.velocity.toUpperCase() : 'HOT'}</span>
                            </span>

                            {item.category && (
                              <span className="bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800/90 dark:text-slate-300 dark:border-slate-700/80 text-xs font-medium px-3 py-1 rounded-full">
                                {item.category}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Row 3 — 2-Column Stat Cards */}
                        <div className="grid grid-cols-2 gap-3">
                          {/* Left Box — Search Volume */}
                          <div className="rounded-xl p-3.5 bg-slate-50 border border-slate-200/80 dark:bg-[#0F172A]/90 dark:border-slate-800 flex flex-col justify-between overflow-hidden relative">
                            <div>
                              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block">
                                Search Volume
                              </span>
                              <div className="mt-2.5 flex items-baseline gap-1">
                                <span className="text-xl font-extrabold text-slate-950 dark:text-white font-mono">
                                  {volValue}
                                </span>
                                <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                                  {volUnit}
                                </span>
                              </div>
                            </div>

                            {/* Bottom Sparkline SVG */}
                            <div className="mt-3 -mx-3.5 -mb-3.5 h-10 w-[calc(100%+1.75rem)] overflow-hidden">
                              <svg className="w-full h-full" viewBox="0 0 100 40" preserveAspectRatio="none">
                                <defs>
                                  <linearGradient id={`sparkGrad-rel-${item.id}-${idx}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.4" />
                                    <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.0" />
                                  </linearGradient>
                                </defs>
                                <path
                                  d="M0,35 Q20,32 40,22 T70,16 T100,6 L100,40 L0,40 Z"
                                  fill={`url(#sparkGrad-rel-${item.id}-${idx})`}
                                />
                                <path
                                  d="M0,35 Q20,32 40,22 T70,16 T100,6"
                                  fill="none"
                                  stroke="#22d3ee"
                                  strokeWidth="2.5"
                                  strokeLinecap="round"
                                />
                              </svg>
                            </div>
                          </div>

                          {/* Right Box — Competition & Viral Score */}
                          <div className="rounded-xl p-3.5 bg-slate-50 border border-slate-200/80 dark:bg-[#0F172A]/90 dark:border-slate-800 flex flex-col justify-between">
                            <div>
                              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block">
                                Competition &amp; Score
                              </span>

                              <div className="mt-2 flex items-center gap-2 flex-wrap">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                                    item.competition === 'Low'
                                      ? 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-400'
                                      : item.competition === 'Medium'
                                      ? 'bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-400'
                                      : 'bg-rose-500/15 text-rose-700 border-rose-500/30 dark:text-rose-400'
                                  }`}
                                >
                                  {item.competition}
                                </span>
                                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                                  {item.growth.startsWith('+') ? item.growth : `+${item.growth}`}
                                </span>
                              </div>

                              <div className="mt-2.5 flex items-baseline gap-1.5">
                                <span className="text-xl font-extrabold text-amber-600 dark:text-amber-400 font-mono">
                                  ({item.viralPotentialScore})
                                </span>
                                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                                  Viral Score
                                </span>
                              </div>
                            </div>

                            <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-linear-to-r from-amber-400 via-emerald-400 to-cyan-400"
                                style={{
                                  width: `${Math.min(100, Math.max(5, item.viralPotentialScore))}%`,
                                }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Row 4 — Full-Width Stacked Action Buttons */}
                        <div className="space-y-2.5 pt-1">
                          <button
                            type="button"
                            onClick={() => handleJumpToAiStudio(item.keyword, item.category)}
                            className="w-full min-h-[46px] rounded-xl bg-linear-to-r from-cyan-400 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-cyan-500/15 transition-all cursor-pointer"
                            title="Generate AI script & titles for this keyword"
                          >
                            <Sparkles className="w-4 h-4 text-amber-200 shrink-0" />
                            <span>Create Content</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleFilterVideosInTab(item.keyword)}
                            className="w-full min-h-[46px] rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 dark:bg-[#0F172A] dark:hover:bg-slate-800/90 dark:border-slate-800 dark:text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                            title="View videos for this keyword"
                          >
                            <Radio className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                            <span>View Videos</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* 2. Desktop Table View (hidden md:block) */}
                <div className="hidden md:block w-full overflow-x-auto no-scrollbar">
                  <table className="w-full text-left text-xs min-w-[620px]">
                    <thead className="bg-slate-50 dark:bg-slate-900/80 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 font-bold uppercase tracking-wider">
                      <tr>
                        <th className="py-3 px-4">Related Keyword</th>
                        <th className="py-3 px-3">Search Volume</th>
                        <th className="py-3 px-3">Competition Level</th>
                        <th className="py-3 px-3">Growth Trend</th>
                        <th className="py-3 px-3">Viral Score</th>
                        <th className="py-3 pr-4 pl-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium ">
                      {relatedKeywords.map((item, idx) => (
                        <tr
                          key={`${item.id}-${idx}`}
                          className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors "
                        >
                          
                          <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                            <div className="flex items-center gap-2">
                            <span>{item.keyword}</span>
                              
                                <button
                                type="button"
                                onClick={() => handleCopyRelatedTag(item.keyword)}
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-400 transition-all cursor-pointer"
                                title="Copy tag"
                              >
                                {copiedRelatedKeyword === item.keyword ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-500" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                                </button>
                                </div>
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
                              {/* 1-Click কন্টেন্ট ক্রিয়েটর shortcut button */}
                              <button
                                type="button"
                                onClick={() =>
                                  handleJumpToAiStudio(item.keyword, item.category)
                                }
                                className="px-2.5 py-1.5 rounded-lg bg-linear-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs active:scale-95 shrink-0"
                                title="Generate AI script & titles for this keyword"
                              >
                                <Sparkles className="w-3 h-3 text-amber-300" />
                                <span>Create Content</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleFilterVideosInTab(item.keyword)}
                                className="px-2.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-600 dark:hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs active:scale-95"
                                title="View videos for this keyword"
                              >
                                <span>View Videos</span>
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
        {/* TAB 5:  Viral Videos Radar (Full Embedded Experience)                   */}
        {/* ========================================================================= */}
        {activeTab === 'videos' && (
          <div className="space-y-6 animate-fadeIn">
            {/* Header Card for Viral Video Radar */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E131F]/80 p-5 sm:p-6 shadow-xs">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  
                  <div>
                    <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                      Viral Video Radar &amp; Outlier Analytics
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
                        Radar
                      </span>
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Real-time regional and topic-based YouTube video trends, viral VPH velocity, and outlier analytics
                    </p>
                  </div>
                </div>

                {/* Country Quick Selector Pills & Refresh / Scan */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full lg:w-auto">
                  <div className="p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-1 overflow-x-auto no-scrollbar flex-nowrap w-full sm:w-auto">
                    {[
                      { code: 'BD', label: '🇧🇩 Bangladesh (BD)' },
                      { code: 'US', label: '🇺🇸 US' },
                      { code: 'IN', label: '🇮🇳 India' },
                      { code: 'GB', label: '🇬🇧 UK' },
                      { code: 'ALL', label: '🌍 Global' },
                    ].map((item) => (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => handleRegionChange(item.code)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 whitespace-nowrap ${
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
                    className="w-full sm:w-auto min-h-[40px] px-3.5 py-2 rounded-xl bg-linear-to-r from-cyan-600 to-blue-600 hover:brightness-110 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-cyan-500/20 cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${
                        videoState.isLoadingLive ? 'animate-spin' : ''
                      }`}
                    />
                    <span>Refresh Radar</span>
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
                  <RefreshCw className="w-3.5 h-3.5" /> Try Again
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

            {/* Results: Skeleton, Grid, Table, or Empty State */}
            {videoState.isLoading ? (
              <VideoGridSkeleton />
            ) : filteredVideos.length === 0 ? (
              <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3 shadow-sm dark:shadow-none">
                <AlertCircle className="w-12 h-12 text-slate-600 dark:text-slate-400 mx-auto" />
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  No videos found!
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                  No videos match your current filters or VPH/Outlier range. Reset filters below or paste any YouTube video URL in the search bar.
                </p>
                <button
                  type="button"
                  onClick={() => dispatch(resetFilters())}
                  className="px-4 py-2 rounded-xl bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950 font-semibold text-xs hover:bg-cyan-700 dark:hover:bg-cyan-400 transition-all cursor-pointer shadow-xs"
                >
                  Reset Filters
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
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-md dark:shadow-xl">
                    <div className="text-xs text-slate-600 dark:text-slate-400 text-center sm:text-left">
                      Showing <strong className="text-slate-900 dark:text-white font-mono">{displayedVideos.length.toLocaleString()}</strong> of <strong className="text-cyan-700 dark:text-cyan-400 font-mono">{filteredVideos.length.toLocaleString()}</strong> viral videos
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => dispatch(loadMoreVideos(24))}
                        className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-xl bg-linear-to-r from-cyan-600 to-blue-600 text-white dark:from-cyan-500 dark:to-blue-600 dark:text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-cyan-500/20 cursor-pointer hover:brightness-105"
                      >
                        <ChevronDown className="w-4 h-4" />
                        <span>Load 24 More Videos</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => dispatch(showAllVideos(filteredVideos.length))}
                        className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 font-medium text-xs transition-colors cursor-pointer border border-slate-200 dark:border-slate-700/60 flex items-center justify-center"
                      >
                        Show All ({filteredVideos.length})
                      </button>
                    </div>
                  </div>
                )}

                {filteredVideos.length > 24 && displayedVideos.length >= filteredVideos.length && (
                  <div className="text-center py-4 text-xs text-slate-600 dark:text-slate-400 font-mono">
                    ✓ All {filteredVideos.length.toLocaleString()} viral videos displayed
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
    </div>
  );
}
