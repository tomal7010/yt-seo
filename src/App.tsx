'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, Loader2, RefreshCw, ChevronDown } from 'lucide-react';

import type {
  VideoItem,
  KpiStats,
  TimeframeFilter,
  MaxSubsFilter,
  VideoTypeFilter,
  SortByFilter,
  ViewMode,
} from './types/video';
import { QUICK_TOPICS } from './data/topics';
import { fetchYouTubeVideosService, extractYouTubeVideoId } from './services/youtubeService';
import { useAuth } from './context/AuthContext';
import { isValidSessionProof } from './services/tokenAuth';

import { Navbar } from './components/layout/Navbar';
import { KpiStatsBar } from './components/analytics/KpiStatsBar';
import { FilterBar } from './components/layout/FilterBar';
import { VideoGrid } from './components/video/VideoGrid';
import { VideoTable } from './components/video/VideoTable';
import { VideoDetailModal } from './components/modals/VideoDetailModal';
import { ApiKeyModal } from './components/modals/ApiKeyModal';
import { CodeModal } from './components/modals/CodeModal';

export default function App(): React.JSX.Element {
  const router = useRouter();
  const { isAuthenticated, user, loading, logout, reverifySession } = useAuth();

  // Data State - Real YouTube Videos
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [isLoadingVideos, setIsLoadingVideos] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [savedVideos, setSavedVideos] = useState<string[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);

  // Filter & Search States
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedTopic, setSelectedTopic] = useState<string>('ALL');
  const [timeframe, setTimeframe] = useState<TimeframeFilter>('ALL');
  const [minVph, setMinVph] = useState<number>(0);
  const [minOutlier, setMinOutlier] = useState<number>(1);
  const [maxSubs, setMaxSubs] = useState<MaxSubsFilter>('ALL');
  const [videoType, setVideoType] = useState<VideoTypeFilter>('ALL');
  const [sortBy, setSortBy] = useState<SortByFilter>('VIEWS');
  const [viewMode, setViewMode] = useState<ViewMode>('GRID');
  const [showSavedOnly, setShowSavedOnly] = useState<boolean>(false);

  // Modals & Live API State
  const [isApiModalOpen, setIsApiModalOpen] = useState<boolean>(false);
  const [isCodeModalOpen, setIsCodeModalOpen] = useState<boolean>(false);
  const [apiKey, setApiKey] = useState<string>('');
  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [liveSearchTopic, setLiveSearchTopic] = useState<string>('Bangla Tech Tutorial');
  const [liveRegionCode, setLiveRegionCode] = useState<string>('BD');
  const [isLoadingLive, setIsLoadingLive] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string>('');
  const [isLiveMode, setIsLiveMode] = useState<boolean>(false);

  // Hydration safety: read localStorage strictly after mount
  useEffect(() => {
    setIsMounted(true);
    try {
      const stored = localStorage.getItem('youtube_api_key');
      if (stored && stored.trim()) {
        setApiKey(stored.trim());
      }
    } catch {
      // Ignore
    }
  }, []);

  // Route Guard: Ensure user has a valid active token; otherwise redirect to /
  useEffect(() => {
    if (isMounted && !loading && (!isAuthenticated || !isValidSessionProof(user))) {
      router.replace('/');
    }
  }, [isMounted, isAuthenticated, user, loading, router]);

  // Persist API key to localStorage when updated
  const handleApiKeyChange = (newKey: string) => {
    setApiKey(newKey);
    try {
      localStorage.setItem('youtube_api_key', newKey.trim());
    } catch {
      // Ignore storage errors
    }
  };

  // Sync saved videos from browser storage per authenticated user or guest
  useEffect(() => {
    const storageKey = user ? `vidiq_saved_${user.uid}` : 'vidiq_saved_guest';
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        setSavedVideos(JSON.parse(raw));
      } else {
        setSavedVideos([]);
      }
    } catch {
      setSavedVideos([]);
    }
  }, [user]);

  // Initial Real YouTube Videos Fetching on App Load
  useEffect(() => {
    let isMounted = true;
    async function loadInitial() {
      setIsLoadingVideos(true);
      setFetchError(null);
      try {
        const result = await fetchYouTubeVideosService({
          apiKey,
          searchTopic: 'ALL',
          regionCode: liveRegionCode,
        });
        if (isMounted) {
          setVideos(result.videos);
          setIsLiveMode(result.isLiveApi);
        }
      } catch (err: unknown) {
        if (isMounted) {
          const msg = err instanceof Error ? err.message : 'ইউটিউব থেকে ভিডিও লোড করতে সমস্যা হয়েছে।';
          setFetchError(msg);
        }
      } finally {
        if (isMounted) {
          setIsLoadingVideos(false);
        }
      }
    }

    if (isAuthenticated) {
      loadInitial();
    }
    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, apiKey, liveRegionCode]);

  // Toggle Save Video
  const toggleSaveVideo = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSavedVideos((prev) => {
      const updated = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      const storageKey = user ? `vidiq_saved_${user.uid}` : 'vidiq_saved_guest';
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch {
        // Ignore storage write error
      }
      return updated;
    });
  };

  // Dynamic YouTube Fetcher (Handles Keywords, Topics, or Direct URLs)
  const handleFetchVideos = async (customQuery?: string) => {
    // Action guard: verify active token in MongoDB before performing search/fetch
    if (isAuthenticated) {
      const isValid = await reverifySession();
      if (!isValid) return;
    }

    const queryToUse = customQuery !== undefined ? customQuery : (searchQuery || liveSearchTopic || 'Bangla');
    setIsLoadingLive(true);
    setApiError('');
    setFetchError(null);

    try {
      const result = await fetchYouTubeVideosService({
        apiKey,
        searchTopic: queryToUse,
        regionCode: liveRegionCode,
      });

      setVideos(result.videos);
      setIsLiveMode(result.isLiveApi);
      setSelectedTopic('ALL');
      setIsApiModalOpen(false);

      // If user pasted a single YouTube URL or ID, automatically open the deep breakdown modal
      if (result.videos.length === 1 && extractYouTubeVideoId(queryToUse)) {
        setSelectedVideo(result.videos[0]);
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setApiError(err.message);
        setFetchError(err.message);
      } else {
        setApiError('API থেকে ডেটা আনতে সমস্যা হয়েছে।');
      }
    } finally {
      setIsLoadingLive(false);
    }
  };

  // Reset to Real Default YouTube Videos
  const handleResetToRealDefault = async () => {
    if (isAuthenticated) {
      const isValid = await reverifySession();
      if (!isValid) return;
    }

    setIsLoadingLive(true);
    setApiError('');
    try {
      const result = await fetchYouTubeVideosService({
        searchTopic: 'ALL',
        regionCode: 'BD',
      });
      setVideos(result.videos);
      setIsLiveMode(result.isLiveApi);
      setSelectedTopic('ALL');
      setSearchQuery('');
      setIsApiModalOpen(false);
    } catch {
      setApiError('রিসেট করতে ব্যর্থ হয়েছে।');
    } finally {
      setIsLoadingLive(false);
    }
  };

  // Filtered and Sorted Videos
  const filteredVideos = useMemo(() => {
    return videos
      .filter((video) => {
        // Saved filter
        if (showSavedOnly && !savedVideos.includes(video.id)) return false;

        // Topic Filter
        if (selectedTopic !== 'ALL') {
          const cat = video.category.toLowerCase();
          const topic = selectedTopic.toLowerCase();
          if (!cat.includes(topic) && !video.tags.some((t) => t.toLowerCase().includes(topic))) {
            return false;
          }
        }

        // Search Query Filter
        if (searchQuery.trim() !== '') {
          const q = searchQuery.toLowerCase();
          const matchTitle = video.title.toLowerCase().includes(q);
          const matchChannel = video.channelName.toLowerCase().includes(q);
          const matchTags = video.tags.some((t) => t.toLowerCase().includes(q));
          const matchId = video.id.toLowerCase() === q;
          if (!matchTitle && !matchChannel && !matchTags && !matchId) return false;
        }

        // Timeframe Filter
        const hoursOld =
          (Date.now() - new Date(video.publishedAt).getTime()) / (1000 * 60 * 60);
        if (timeframe === '24H' && hoursOld > 24) return false;
        if (timeframe === '7D' && hoursOld > 24 * 7) return false;
        if (timeframe === '30D' && hoursOld > 24 * 30) return false;

        // Minimum VPH Filter
        if (video.vph < minVph) return false;

        // Minimum Outlier Multiplier Filter
        if (video.outlierScore < minOutlier) return false;

        // Subscriber Size Filter (Find small channels with big views)
        if (maxSubs === 'UNDER_10K' && video.channelSubs >= 10000) return false;
        if (maxSubs === 'UNDER_50K' && video.channelSubs >= 50000) return false;
        if (maxSubs === 'UNDER_100K' && video.channelSubs >= 100000) return false;

        // Video Type (Long vs Shorts)
        if (videoType === 'LONG' && video.isShort) return false;
        if (videoType === 'SHORTS' && !video.isShort) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'VIEWS') return b.views - a.views;
        if (sortBy === 'VPH') return b.vph - a.vph;
        if (sortBy === 'OUTLIER') return b.outlierScore - a.outlierScore;
        if (sortBy === 'ENGAGEMENT') return b.engagementRate - a.engagementRate;
        if (sortBy === 'RECENT') {
          return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
        }
        return 0;
      });
  }, [
    videos,
    showSavedOnly,
    savedVideos,
    selectedTopic,
    searchQuery,
    timeframe,
    minVph,
    minOutlier,
    maxSubs,
    videoType,
    sortBy,
  ]);

  // Pagination configuration for smooth rendering of 1,000 videos
  const PAGE_SIZE = 24;
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  // Reset pagination when filters, search, or sorting change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [
    searchQuery,
    selectedTopic,
    timeframe,
    minVph,
    minOutlier,
    maxSubs,
    videoType,
    sortBy,
    showSavedOnly,
  ]);

  // Strict Real-Time Token Enforcement: Re-verify against MongoDB on major user actions (filtering/searching)
  useEffect(() => {
    if (!isAuthenticated || !user) return;
    const timer = setTimeout(() => {
      reverifySession();
    }, 400);
    return () => clearTimeout(timer);
  }, [
    searchQuery,
    selectedTopic,
    timeframe,
    minVph,
    minOutlier,
    maxSubs,
    videoType,
    sortBy,
    showSavedOnly,
    isAuthenticated,
    user,
    reverifySession,
  ]);

  // Real-time Session Heartbeat: periodically verify against MongoDB so expired or deleted tokens immediately log out
  useEffect(() => {
    if (!isAuthenticated || !user) return;
    const heartbeatTimer = setInterval(() => {
      reverifySession();
    }, 15000);
    return () => clearInterval(heartbeatTimer);
  }, [isAuthenticated, user, reverifySession]);

  // Paginated slice for 60fps rendering without DOM bloat
  const displayedVideos = useMemo(() => {
    return filteredVideos.slice(0, visibleCount);
  }, [filteredVideos, visibleCount]);

  // Summary Stats for Top KPI Bar (Calculated over all matched videos)
  const kpiStats: KpiStats = useMemo(() => {
    if (filteredVideos.length === 0) {
      return { avgVph: 0, maxOutlier: 0, totalViews: 0, topEngagement: 0 };
    }
    const totalViews = filteredVideos.reduce((acc, v) => acc + v.views, 0);
    const avgVph = Math.round(
      filteredVideos.reduce((acc, v) => acc + v.vph, 0) / filteredVideos.length
    );
    const maxOutlier = Math.max(...filteredVideos.map((v) => v.outlierScore));
    const topEngagement = Math.max(...filteredVideos.map((v) => v.engagementRate));
    return { avgVph, maxOutlier, totalViews, topEngagement };
  }, [filteredVideos]);

  // Reset all filters
  const resetFilters = () => {
    setSearchQuery('');
    setSelectedTopic('ALL');
    setTimeframe('ALL');
    setMinVph(0);
    setMinOutlier(1);
    setMaxSubs('ALL');
    setVideoType('ALL');
    setSortBy('VIEWS');
    setShowSavedOnly(false);
    setVisibleCount(PAGE_SIZE);
  };

  const hasActiveFilters = Boolean(
    minVph > 0 ||
    minOutlier > 1 ||
    maxSubs !== 'ALL' ||
    timeframe !== 'ALL' ||
    selectedTopic !== 'ALL' ||
    searchQuery
  );

  const handleLogout = () => {
    logout();
    router.replace('/');
  };

  // Initial loading splash screen (identical during SSR and initial client hydration)
  if (loading || !isMounted) {
    return (
      <div className="min-h-screen bg-[#070A11] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-cyan-400">
          <Loader2 className="w-9 h-9 animate-spin text-cyan-400" />
          <p className="text-xs font-mono text-slate-400 tracking-wider">
            ড্যাশবোর্ড নিরাপত্তা যাচাই করা হচ্ছে...
          </p>
        </div>
      </div>
    );
  }

  // Route Guard: Redirect to / if not authenticated
  if (!isAuthenticated || !isValidSessionProof(user)) {
    return (
      <div className="min-h-screen bg-[#070A11] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-cyan-400">
          <Loader2 className="w-9 h-9 animate-spin text-cyan-400" />
          <p className="text-xs font-mono text-slate-400 tracking-wider">
            লগইন পেজে রিডাইরেক্ট করা হচ্ছে...
          </p>
        </div>
      </div>
    );
  }

  // Protected Main Dashboard
  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Top Navigation */}
      <Navbar
        savedCount={savedVideos.length}
        showSavedOnly={showSavedOnly}
        isLiveMode={isLiveMode}
        onToggleSaved={() => setShowSavedOnly(!showSavedOnly)}
        onOpenCodeModal={() => setIsCodeModalOpen(true)}
        onOpenApiModal={() => setIsApiModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* KPI Overview Cards */}
        <KpiStatsBar stats={kpiStats} totalVideosCount={filteredVideos.length} />

        {/* Global Error Banner if any */}
        {fetchError && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between text-xs text-rose-300">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{fetchError}</span>
            </div>
            <button
              onClick={() => handleFetchVideos()}
              className="px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 font-medium flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> আবার চেষ্টা করুন
            </button>
          </div>
        )}

        {/* Search & Filter Bar */}
        <FilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          isLiveMode={isLiveMode}
          isLoadingLive={isLoadingLive}
          onLiveSearch={() => handleFetchVideos(searchQuery || 'Bangla')}
          selectedTopic={selectedTopic}
          onSelectTopic={(topic) => setSelectedTopic(topic)}
          quickTopics={QUICK_TOPICS}
          timeframe={timeframe}
          onTimeframeChange={setTimeframe}
          minVph={minVph}
          onMinVphChange={setMinVph}
          minOutlier={minOutlier}
          onMinOutlierChange={setMinOutlier}
          maxSubs={maxSubs}
          onMaxSubsChange={setMaxSubs}
          videoType={videoType}
          onVideoTypeChange={setVideoType}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          filteredCount={filteredVideos.length}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={resetFilters}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        {/* Results: Loading, Grid, Table, or Empty State */}
        {isLoadingVideos ? (
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-16 text-center space-y-4">
            <Loader2 className="w-10 h-10 text-cyan-400 animate-spin mx-auto" />
            <h3 className="text-base font-semibold text-white">
              রিয়েল ইউটিউব ভিডিও ডেটা ফেচ করা হচ্ছে...
            </h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              ইউটিউব থাম্বনেইল, চ্যানেল ইনফো এবং VPH স্পিড লোড হচ্ছে, অনুগ্রহ করে অপেক্ষা করুন।
            </p>
          </div>
        ) : filteredVideos.length === 0 ? (
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
            <AlertCircle className="w-12 h-12 text-slate-500 mx-auto" />
            <h3 className="text-lg font-semibold text-white">
              কোনো ভিডিও পাওয়া যায়নি!
            </h3>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              আপনার বর্তমান ফিল্টার বা VPH/Outlier রেঞ্জের সাথে মিলছে না। নিচের
              বাটনে ক্লিক করে ফিল্টার রিসেট করুন অথবা সার্চ বারে যেকোনো ইউটিউব ভিডিওর লিঙ্ক পেস্ট করুন।
            </p>
            <button
              onClick={resetFilters}
              className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-semibold text-xs hover:bg-cyan-400 transition-all cursor-pointer"
            >
              ফিল্টার রিসেট করুন
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {viewMode === 'GRID' ? (
              <VideoGrid
                videos={displayedVideos}
                savedVideos={savedVideos}
                onToggleSave={toggleSaveVideo}
                onSelectVideo={setSelectedVideo}
              />
            ) : (
              <VideoTable
                videos={displayedVideos}
                onSelectVideo={setSelectedVideo}
              />
            )}

            {/* Pagination / Load More Bar */}
            {filteredVideos.length > displayedVideos.length && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl">
                <div className="text-xs text-slate-400">
                  প্রদর্শিত হচ্ছে <strong className="text-white font-mono">{displayedVideos.length.toLocaleString()}</strong> টি / মোট <strong className="text-cyan-400 font-mono">{filteredVideos.length.toLocaleString()}</strong> টি ভাইরাল ভিডিও
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button
                    onClick={() => setVisibleCount((prev) => Math.min(filteredVideos.length, prev + 24))}
                    className="flex-1 sm:flex-initial px-6 py-2.5 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-cyan-500/20 cursor-pointer"
                  >
                    <ChevronDown className="w-4 h-4" />
                    <span>আরও ২৪টি ভিডিও লোড করুন (Load More)</span>
                  </button>
                  <button
                    onClick={() => setVisibleCount(filteredVideos.length)}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-xs transition-colors cursor-pointer border border-slate-700/60"
                  >
                    সবগুলো দেখুন ({filteredVideos.length})
                  </button>
                </div>
              </div>
            )}

            {filteredVideos.length > 24 && displayedVideos.length >= filteredVideos.length && (
              <div className="text-center py-4 text-xs text-slate-500 font-mono">
                ✓ সব {filteredVideos.length.toLocaleString()}টি ভাইরাল ভিডিও সফলভাবে প্রদর্শিত হয়েছে
              </div>
            )}
          </div>
        )}
      </main>

      {/* Video Deep-Dive Drawer */}
      {selectedVideo && (
        <VideoDetailModal
          video={selectedVideo}
          onClose={() => setSelectedVideo(null)}
        />
      )}

      {/* YouTube API Connection Modal */}
      <ApiKeyModal
        isOpen={isApiModalOpen}
        onClose={() => setIsApiModalOpen(false)}
        apiKey={apiKey}
        onApiKeyChange={handleApiKeyChange}
        liveSearchTopic={liveSearchTopic}
        onLiveSearchTopicChange={setLiveSearchTopic}
        liveRegionCode={liveRegionCode}
        onLiveRegionCodeChange={setLiveRegionCode}
        isLoadingLive={isLoadingLive}
        apiError={apiError}
        isLiveMode={isLiveMode}
        onFetch={() => handleFetchVideos()}
        onResetToDemo={handleResetToRealDefault}
      />

      {/* Algorithm & Backend Code Guide Modal */}
      <CodeModal
        isOpen={isCodeModalOpen}
        onClose={() => setIsCodeModalOpen(false)}
      />
    </div>
  );
}
