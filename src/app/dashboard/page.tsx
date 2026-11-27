'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, Loader2, RefreshCw, ChevronDown, Lock, MessageCircle, Send } from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  hydrateAuthThunk,
  verifySessionThunk,
  logout,
} from '@/store/slices/authSlice';
import {
  fetchVideosThunk,
  setSavedVideos,
  fetchSavedVideosThunk,
  toggleSaveVideo,
  setSelectedVideo,
  setSearchQuery,
  setSelectedTopic,
  setTimeframe,
  setMinVph,
  setMinOutlier,
  setMaxSubs,
  setVideoType,
  setSortBy,
  setViewMode,
  toggleSavedOnly,
  resetFilters,
  loadMoreVideos,
  showAllVideos,
  hydrateApiKeyFromStorage,
  setRegionCode,
  setRadarTopicQuery,
  
  selectFilteredVideos,
  selectDisplayedVideos,
  selectKpiStats,
  selectHasActiveFilters,
} from '@/store/slices/videoSlice';
import { isValidSessionProof } from '@/services/tokenAuth';
import { QUICK_TOPICS } from '@/data/topics';
import { toggleVideoInStorage, getSavedVideoIds, SAVED_VIDEOS_EVENT } from '@/utils/savedVideos';

import { Navbar } from '@/components/layout/Navbar';
import {
  KpiStatsBar,
  FilterBar,
  VideoGrid,
  VideoTable,
  VideoModal,
} from '@/components/dashboard';

export default function DashboardPage(): React.JSX.Element {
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

  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [settings, setSettings] = useState<{ whatsappUrl: string; telegramUrl: string }>({
    whatsappUrl: '',
    telegramUrl: '',
  });

  // Fetch dynamic settings from MongoDB /api/settings on mount
  useEffect(() => {
    let isSubscribed = true;
    async function loadSettings() {
      try {
        const res = await fetch('/api/settings');
        if (res.ok) {
          const data = await res.json();
          if (isSubscribed) {
            setSettings({
              whatsappUrl: data.whatsappUrl || '',
              telegramUrl: data.telegramUrl || '',
            });
          }
        }
      } catch (err) {
        console.error('Failed to load settings:', err);
      }
    }
    loadSettings();
    return () => {
      isSubscribed = false;
    };
  }, []);

  // 1. Initial Client Hydration
  useEffect(() => {
    setIsMounted(true);
    dispatch(hydrateAuthThunk());
    dispatch(hydrateApiKeyFromStorage());
  }, [dispatch]);

  // 2. Load Saved Videos directly from Database when authenticated user is determined
  useEffect(() => {
    if (isMounted && isAuthenticated && user?.uid) {
      dispatch(fetchSavedVideosThunk());
    }
  }, [isMounted, isAuthenticated, user?.uid, dispatch]);

  // 2b. Sync Saved Videos in real-time across tabs and modals
  useEffect(() => {
    const handleSavedUpdated = () => {
      dispatch(setSavedVideos(getSavedVideoIds(user?.uid)));
    };
    window.addEventListener(SAVED_VIDEOS_EVENT, handleSavedUpdated);
    return () => {
      window.removeEventListener(SAVED_VIDEOS_EVENT, handleSavedUpdated);
    };
  }, [user?.uid, dispatch]);

  // 3. Route Guard: Ensure user has an active, cryptographically valid session proof
  useEffect(() => {
    if (isMounted && isHydrated && !authLoading) {
      if (!isAuthenticated || !isValidSessionProof(user)) {
        router.replace('/');
      }
    }
  }, [isMounted, isHydrated, authLoading, isAuthenticated, user, router]);

  // 4. Initial Real YouTube Videos Load (when authenticated and has YouTube access)
  useEffect(() => {
    if (isAuthenticated && hasYoutubeAccess) {
      if (videoState.videos.length === 0) {
        dispatch(fetchVideosThunk());
      }
    }
  }, [isAuthenticated, hasYoutubeAccess, videoState.videos.length, dispatch]);

  // 5. Real-Time Token Security Heartbeat: verifies session against MongoDB Atlas periodically
  useEffect(() => {
    if (!isAuthenticated || !user) return;
    const heartbeatTimer = setInterval(() => {
      dispatch(verifySessionThunk());
    }, 15000);
    return () => clearInterval(heartbeatTimer);
  }, [isAuthenticated, user, dispatch]);

  // User Action Handlers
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

    dispatch(toggleSaveVideo({ id, userUid: user?.uid }));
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

  // Hydration safety: render matching loading state
  if (!isMounted || !isHydrated || authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#070A11] flex items-center justify-center transition-colors">
        <div className="flex flex-col items-center gap-4 text-cyan-600 dark:text-cyan-400">
          <Loader2 className="w-9 h-9 animate-spin text-cyan-600 dark:text-cyan-400" />
          <p className="text-xs font-mono text-slate-600 dark:text-slate-400 tracking-wider">
            ড্যাশবোর্ড নিরাপত্তা যাচাই করা হচ্ছে...
          </p>
        </div>
      </div>
    );
  }

  // Route Guard fallback render while redirecting
  if (!isAuthenticated || !isValidSessionProof(user)) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#070A11] flex items-center justify-center transition-colors">
        <div className="flex flex-col items-center gap-4 text-cyan-600 dark:text-cyan-400">
          <Loader2 className="w-9 h-9 animate-spin text-cyan-600 dark:text-cyan-400" />
          <p className="text-xs font-mono text-slate-600 dark:text-slate-400 tracking-wider">
            লগইন পেজে রিডাইরেক্ট করা হচ্ছে...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950 transition-colors duration-250 overflow-x-hidden">
      {/* Top Navigation */}
      <Navbar
        savedCount={videoState.savedVideos.length}
        showSavedOnly={videoState.showSavedOnly}
        onToggleSaved={() => dispatch(toggleSavedOnly())}
        onLogout={handleLogout}
      />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 pt-20 sm:pt-24 pb-6 sm:pb-8 space-y-4 sm:space-y-6">
        {!hasYoutubeAccess ? (
          <div className="rounded-3xl border border-amber-500/30 bg-white dark:bg-[#0E131F] p-8 sm:p-12 text-center shadow-xl space-y-4 animate-fadeIn">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 mx-auto">
              <Lock className="w-8 h-8 text-amber-500" />
            </div>
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>🔒 অ্যাক্সেস সীমাবদ্ধ (Access Restricted)</span>
              </div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                এই প্রিমিয়াম ফিচারটি আপনার অ্যাকাউন্টে সক্রিয় নেই
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                এই টুলটি ব্যবহার করার জন্য অনুমোদিত অ্যাক্সেস প্রয়োজন। ফিচারটি চালু করতে অনুগ্রহ করে এডমিনের সাথে যোগাযোগ করুন।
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
                    <span>WhatsApp এ যোগাযোগ</span>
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
                    <span>Telegram এ যোগাযোগ</span>
                  </a>
                )}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* KPI Overview Cards */}
            <KpiStatsBar stats={kpiStats} totalVideosCount={filteredVideos.length} />

            {/* Global Error Banner if any */}
            {videoState.error && (
              <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between text-xs text-rose-700 dark:text-rose-300">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-500 dark:text-rose-400" />
                  <span>{videoState.error}</span>
                </div>
                <button
                  onClick={() => handleFetchVideos()}
                  className="px-3 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 dark:bg-rose-500/20 dark:hover:bg-rose-500/30 text-rose-700 dark:text-rose-200 font-medium flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> আবার চেষ্টা করুন
                </button>
              </div>
            )}

            {/* Search & Filter Bar */}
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
                  আপনার বর্তমান ফিল্টার বা VPH/Outlier রেঞ্জের সাথে মিলছে না। নিচের
                  বাটনে ক্লিক করে ফিল্টার রিসেট করুন অথবা সার্চ বারে যেকোনো ইউটিউব ভিডিওর লিঙ্ক পেস্ট করুন।
                </p>
                <button
                  onClick={() => dispatch(resetFilters())}
                  className="px-4 py-2 rounded-xl bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950 font-semibold text-xs hover:bg-cyan-700 dark:hover:bg-cyan-400 transition-all cursor-pointer shadow-sm"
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
                        onClick={() => dispatch(loadMoreVideos(24))}
                        className="flex-1 sm:flex-initial px-6 py-2.5 rounded-xl bg-linear-to-r from-cyan-600 to-blue-600 text-white dark:from-cyan-500 dark:to-blue-600 dark:text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-cyan-500/20 cursor-pointer hover:brightness-105"
                      >
                        <ChevronDown className="w-4 h-4" />
                        <span>আরও ২৪টি ভিডিও লোড করুন (Load More)</span>
                      </button>
                      <button
                        onClick={() => dispatch(showAllVideos(filteredVideos.length))}
                        className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 font-semibold text-xs transition-colors cursor-pointer border border-slate-200 dark:border-slate-700/60 shadow-xs"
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
