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

export default function DashboardPage(): React.JSX.Element {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { user, isAuthenticated, loading: authLoading, isHydrated } = useAppSelector(
    (state) => state.auth
  );

  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [liveSavedCount, setLiveSavedCount] = useState<number>(0);
  const [isSavedModalOpen, setIsSavedModalOpen] = useState<boolean>(false);
  const initialFetchedRef = useRef<boolean>(false);

  // 1. Client hydration & sibling route prefetch
  useEffect(() => {
    setIsMounted(true);
    router.prefetch('/youtube-seo');
    router.prefetch('/movie');
    void dispatch(hydrateAuthThunk());
  }, [dispatch, router]);

  // 2. Fetch permissions & saved videos count once authenticated
  useEffect(() => {
    if (!isMounted || !isHydrated || !isAuthenticated || !user?.uid) return;
    if (initialFetchedRef.current) return;
    initialFetchedRef.current = true;

    void Promise.allSettled([
      dispatch(fetchUserPermissionsThunk()),
      fetchSavedVideos(false, user.uid)
        .then((items) => setLiveSavedCount(items.length))
        .catch(() => setLiveSavedCount(getSavedVideos(user.uid).length)),
    ]);
  }, [isMounted, isHydrated, isAuthenticated, user?.uid, dispatch]);

  // 3. Keep saved videos count in sync across modals/tabs
  useEffect(() => {
    const syncCount = () => {
      setLiveSavedCount(getSavedVideos(user?.uid).length);
    };

    if (isMounted) {
      syncCount();
    }

    window.addEventListener(SAVED_VIDEOS_EVENT, syncCount);
    return () => {
      window.removeEventListener(SAVED_VIDEOS_EVENT, syncCount);
    };
  }, [isMounted, user?.uid]);

  // 4. Route guard: require active valid session proof
  useEffect(() => {
    if (isMounted && isHydrated && !authLoading) {
      if (!isAuthenticated || !isValidSessionProof(user)) {
        router.replace('/');
      }
    }
  }, [isMounted, isHydrated, authLoading, isAuthenticated, user, router]);

  // 5. Real-time token security heartbeat (20s)
  useEffect(() => {
    if (!isAuthenticated || !user) return;
    const heartbeatTimer = setInterval(() => {
      void dispatch(verifySessionThunk());
    }, 20000);
    return () => clearInterval(heartbeatTimer);
  }, [isAuthenticated, user, dispatch]);

  const handleLogout = () => {
    dispatch(logout());
    router.replace('/');
  };

  const isAuthReady = isMounted && isHydrated && !authLoading;
  const isAuthorizedSession = isAuthReady && isAuthenticated && isValidSessionProof(user);

  return (
    <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950 transition-colors duration-250 overflow-x-hidden">
      <Navbar savedCount={liveSavedCount} onLogout={handleLogout} />

      <main className="pt-24 pb-12">
        <div className="max-w-5xl mx-auto px-4">
          {!isAuthReady ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 animate-pulse">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-36 sm:h-40 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800"
                />
              ))}
            </div>
          ) : !isAuthorizedSession ? (
            <div className="max-w-md mx-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-8 text-center">
              <p className="text-xs font-mono text-slate-600 dark:text-slate-400 tracking-wider">
                লগইন পেজে রিডাইরেক্ট করা হচ্ছে...
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              {/* 1. YouTube SEO */}
              <button
                type="button"
                onClick={() => router.push('/youtube-seo')}
                title="ইউটিউব এসইও টুলস ও কিওয়ার্ড রাডার খুলুন"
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
                  কীওয়ার্ড রাডার, ট্যাগ ও টাইটেল চেকার
                </span>
              </button>

              {/* 2. Movie Hub */}
              <button
                type="button"
                onClick={() => router.push('/movie')}
                title="মুভি ও ভিডিও লাইব্রেরি খুলুন"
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
                  মুভি স্ট্রিমিং ও ডাউনলোড
                </span>
              </button>

              {/* 3. Saved Videos */}
              <button
                type="button"
                onClick={() => setIsSavedModalOpen(true)}
                title={`Saved Videos (${liveSavedCount})`}
                className="group col-span-2 sm:col-span-1 flex flex-col items-center justify-center text-center p-4 sm:p-6 rounded-2xl border bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 hover:border-cyan-500/60 dark:hover:border-cyan-500/60 hover:-translate-y-0.5 transition-all cursor-pointer relative shadow-xs hover:shadow-md dark:shadow-none active:scale-[0.99]"
              >
                <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                  {liveSavedCount}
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
          )}
        </div>
      </main>

      <SavedModal
        isOpen={isSavedModalOpen}
        onClose={() => setIsSavedModalOpen(false)}
      />
    </div>
  );
}
