'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Film, Bookmark } from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  hydrateAuthThunk,
  fetchUserPermissionsThunk,
  verifySessionThunk,
  logout,
} from '@/store/slices/authSlice';
import { isValidSessionProof } from '@/services/tokenAuth';
import { getSavedVideos, fetchSavedVideos, SAVED_VIDEOS_EVENT } from '@/utils/savedVideos';

import { Navbar } from '@/components/layout/Navbar';
import { SavedModal } from '@/components/modals/SavedModal';
import { AdSlot } from '@/components/ads/AdSlot';
import { fetchActiveAds } from '@/services/adsApi';
import { getMovieHubUrl } from '@/lib/movieHub';
import type { AdItem } from '@/types';

export default function HomeDashboardPage(): React.JSX.Element {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { user, isAuthenticated, loading: authLoading, isHydrated } = useAppSelector(
    (state) => state.auth
  );

  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [liveSavedCount, setLiveSavedCount] = useState<number>(0);
  const [isSavedModalOpen, setIsSavedModalOpen] = useState<boolean>(false);
  const [ads, setAds] = useState<AdItem[]>([]);
  const initialFetchedRef = useRef<boolean>(false);

  const isAuthReady = isMounted && isHydrated && !authLoading;
  const isAuthorizedSession = Boolean(
    isAuthReady && isAuthenticated && isValidSessionProof(user)
  );
  const movieHubUrl = getMovieHubUrl();

  // 1. Client hydration & sibling route prefetch
  useEffect(() => {
    setIsMounted(true);
    router.prefetch('/youtube-seo');
    router.prefetch('/login');
    void dispatch(hydrateAuthThunk());
  }, [dispatch, router]);

  // 1b. Fetch active ads for Dashboard placements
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

  // 2. Fetch permissions & saved videos count ONLY when authenticated
  useEffect(() => {
    if (!isAuthorizedSession || !user?.uid) {
      initialFetchedRef.current = false;
      setLiveSavedCount(0);
      setIsSavedModalOpen(false);
      return;
    }

    if (initialFetchedRef.current) return;
    initialFetchedRef.current = true;

    void Promise.allSettled([
      dispatch(fetchUserPermissionsThunk()),
      fetchSavedVideos(false, user.uid)
        .then((items) => setLiveSavedCount(items.length))
        .catch(() => setLiveSavedCount(getSavedVideos(user.uid).length)),
    ]);
  }, [isAuthorizedSession, user?.uid, dispatch]);

  // 3. Keep saved videos count in sync across modals/tabs for authenticated users
  useEffect(() => {
    if (!isAuthorizedSession || !user?.uid) {
      setLiveSavedCount(0);
      return;
    }

    const syncCount = () => {
      setLiveSavedCount(getSavedVideos(user.uid).length);
    };

    syncCount();
    window.addEventListener(SAVED_VIDEOS_EVENT, syncCount);
    return () => {
      window.removeEventListener(SAVED_VIDEOS_EVENT, syncCount);
    };
  }, [isAuthorizedSession, user?.uid]);

  // 4. Real-time token security heartbeat (20s) ONLY for active authenticated sessions
  useEffect(() => {
    if (!isAuthorizedSession || !user) return;
    const heartbeatTimer = setInterval(() => {
      void dispatch(verifySessionThunk());
    }, 20000);
    return () => clearInterval(heartbeatTimer);
  }, [isAuthorizedSession, user, dispatch]);

  const handleLogout = () => {
    setIsSavedModalOpen(false);
    setLiveSavedCount(0);
    dispatch(logout());
  };

  const handleSavedCardClick = () => {
    if (isAuthorizedSession) {
      setIsSavedModalOpen(true);
    } else {
      router.push('/login');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950 transition-colors duration-250 overflow-x-hidden">
      <Navbar savedCount={liveSavedCount} onLogout={handleLogout} />

      <main className="pt-24 pb-12">
        <div className="max-w-5xl mx-auto px-4 space-y-6">
          <AdSlot placement="dashboard_top" ads={ads} />

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            {/* 1. YouTube SEO */}
            <button
              type="button"
              onClick={() => router.push('/youtube-seo')}
              title="Open YouTube SEO Tools & Keyword Radar"
              className="group flex flex-col items-center justify-center text-center p-4 sm:p-6 rounded-2xl border bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 hover:border-cyan-500/60 dark:hover:border-cyan-500/60 hover:-translate-y-0.5 transition-all cursor-pointer relative shadow-xs hover:shadow-md dark:shadow-none active:scale-[0.99]"
            >
              <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-black bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950">
                PRO
              </span>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-amber-500/12 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400 border border-amber-500/25">
                <Sparkles className="w-6 h-6" />
              </div>
              <span className="mt-3 font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                YouTube SEO
              </span>
              <span className="mt-1 text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
                Keyword radar, tags &amp; title checker
              </span>
            </button>

            {/* 2. Movie Hub */}
            <a
              href={movieHubUrl || '#'}
              onClick={(e) => {
                if (!movieHubUrl) {
                  e.preventDefault();
                }
              }}
              aria-disabled={!movieHubUrl}
              title="Open Movie & Video Library"
              className="group flex flex-col items-center justify-center text-center p-4 sm:p-6 rounded-2xl border bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 hover:border-cyan-500/60 dark:hover:border-cyan-500/60 hover:-translate-y-0.5 transition-all cursor-pointer relative shadow-xs hover:shadow-md dark:shadow-none active:scale-[0.99]"
            >
              <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950">
                HD
              </span>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-indigo-500/12 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400 border border-indigo-500/25">
                <Film className="w-6 h-6" />
              </div>
              <span className="mt-3 font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                Movie Hub
              </span>
              <span className="mt-1 text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
                Stream &amp; download curated movies
              </span>
            </a>

            {/* 3. Saved Videos */}
            <button
              type="button"
              onClick={handleSavedCardClick}
              title={
                isAuthorizedSession
                  ? `Saved Videos (${liveSavedCount})`
                  : 'Login to view Saved Videos'
              }
              className="group col-span-2 sm:col-span-1 flex flex-col items-center justify-center text-center p-4 sm:p-6 rounded-2xl border bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 hover:border-cyan-500/60 dark:hover:border-cyan-500/60 hover:-translate-y-0.5 transition-all cursor-pointer relative shadow-xs hover:shadow-md dark:shadow-none active:scale-[0.99]"
            >
              <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                {isAuthorizedSession ? liveSavedCount : 'Login'}
              </span>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-cyan-500/12 text-cyan-600 dark:bg-cyan-500/15 dark:text-cyan-400 border border-cyan-500/25">
                <Bookmark className="w-6 h-6" />
              </div>
              <span className="mt-3 font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                Saved Videos
              </span>
              <span className="mt-1 text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
                View bookmarked items
              </span>
            </button>
          </div>

          <AdSlot placement="dashboard_bottom" ads={ads} />
        </div>
      </main>

      {isAuthorizedSession && (
        <SavedModal
          isOpen={isSavedModalOpen}
          onClose={() => setIsSavedModalOpen(false)}
        />
      )}
    </div>
  );
}
