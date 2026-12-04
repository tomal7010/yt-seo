'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Flame,
  Bookmark,
  LogOut,
  ShieldCheck,
  User,
  Clock,
  AlertTriangle,
  Sparkles,
  Crown,
  RefreshCw,
  Sun,
  Moon,
  ChevronDown,
  Film,
  LayoutDashboard,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { toggleTheme } from '@/store/slices/themeSlice';
import { fetchSubscriptionPlans } from '@/store/slices/planSlice';
import { logout, fetchUserPermissionsThunk } from '@/store/slices/authSlice';
import { calculateDaysRemaining, maskToken } from '@/services/tokenAuth';
import { SubscriptionOrderModal, type PlanDetails } from '../subscription/SubscriptionOrderModal';
import { SUBSCRIPTION_PLANS } from '../subscription/SubscriptionPlans';
import { SavedModal } from '../modals/SavedModal';
import { getSavedVideos, fetchSavedVideos, SAVED_VIDEOS_EVENT } from '@/utils/savedVideos';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';

interface NavbarProps {
  savedCount?: number;
  showSavedOnly?: boolean;
  onToggleSaved?: () => void;
  onLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  savedCount = 0,
  showSavedOnly = false,
  onToggleSaved = () => {},
  onLogout,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const theme = useAppSelector((state) => state.theme.theme);
  const dynamicPlans = useAppSelector((state) => state.plan.plans);
  const ctaConfig = useAppSelector((state) => state.plan.ctaConfig);
  const activePlans = dynamicPlans.length > 0 ? dynamicPlans : SUBSCRIPTION_PLANS;

  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const [isRenewModalOpen, setIsRenewModalOpen] = useState<boolean>(false);
  const [isSavedModalOpen, setIsSavedModalOpen] = useState<boolean>(false);
  const [liveSavedCount, setLiveSavedCount] = useState<number>(0);
  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [selectedPlanForRenew, setSelectedPlanForRenew] = useState<PlanDetails>(
    () => activePlans.find((p) => p.popular) || activePlans[0] || SUBSCRIPTION_PLANS[0]
  );

  const profileMenuRef = useRef<HTMLDivElement>(null);
  const servicesMenuRef = useRef<HTMLDivElement>(null);

  const authAssignedApis = useAppSelector((state) => state.auth.assignedApis);
  const assignedApis =
    authAssignedApis && authAssignedApis.length > 0
      ? authAssignedApis
      : user?.assignedApis || [];

  const [isServicesOpen, setIsServicesOpen] = useState<boolean>(false);

  // Prefetch sibling dashboard routes for instant navigation
  useEffect(() => {
    router.prefetch('/dashboard');
    router.prefetch('/youtube-seo');
    router.prefetch('/movie');
  }, [router]);

  // Refresh user permissions from database on mount (deduped via cache) & window focus
  useEffect(() => {
    if (!user?.sessionProof && !user?.token) return;

    // Initial mount uses shared deduplicated cache (no extra network call right after login)
    void dispatch(fetchUserPermissionsThunk());

    const refreshOnFocus = () => {
      void dispatch(fetchUserPermissionsThunk());
    };

    window.addEventListener('focus', refreshOnFocus);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshOnFocus();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('focus', refreshOnFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [user?.sessionProof, user?.token, dispatch]);

  // Outside click & Escape key listener for services dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (
        servicesMenuRef.current &&
        !servicesMenuRef.current.contains(event.target as Node)
      ) {
        setIsServicesOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsServicesOpen(false);
      }
    };

    if (isServicesOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isServicesOpen]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Sync Saved Videos count & subscription plans in parallel on mount
  useEffect(() => {
    const syncCount = () => {
      setLiveSavedCount(getSavedVideos(user?.uid).length);
    };

    const tasks: Promise<unknown>[] = [];
    if (user?.uid) {
      tasks.push(
        fetchSavedVideos(false, user.uid)
          .then((items) => {
            setLiveSavedCount(items.length);
          })
          .catch(() => {
            syncCount();
          })
      );
    } else {
      syncCount();
    }

    if (dynamicPlans.length === 0) {
      tasks.push(dispatch(fetchSubscriptionPlans()));
    }

    if (tasks.length > 0) {
      void Promise.allSettled(tasks);
    }

    window.addEventListener(SAVED_VIDEOS_EVENT, syncCount);
    return () => {
      window.removeEventListener(SAVED_VIDEOS_EVENT, syncCount);
    };
  }, [user?.uid, dispatch, dynamicPlans.length]);

  // Outside click & Escape key listener for profile dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDropdownOpen]);

  // Calculate live countdown metrics
  const daysRemaining = user
    ? typeof user.daysRemaining === 'number'
      ? user.daysRemaining
      : calculateDaysRemaining(user.expiresAt)
    : 0;

  const isExpiringSoon = daysRemaining <= 3;
  const planName = user?.plan || 'Monthly Pro';
  const isYearly =
    planName.toLowerCase().includes('yearly') || planName.toLowerCase().includes('vip');
  const isTrial = planName.toLowerCase().includes('trial');

  const handleOpenRenew = () => {
    const matched = activePlans.find(
      (p) =>
        p.name.toLowerCase() === planName.toLowerCase() ||
        p.id.toLowerCase() === planName.toLowerCase()
    );
    setSelectedPlanForRenew(matched || activePlans.find((p) => p.popular) || activePlans[0]);
    setIsRenewModalOpen(true);
  };

  const maskedTokenDisplay = user?.maskedToken || (user?.token ? maskToken(user.token) : 'bbt_****sbs');
  const displaySavedCount = isMounted ? liveSavedCount : savedCount;

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 w-full border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md transition-colors duration-250">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* ========================================================= */}
          {/* 1. Left Side: Brand Logo, Title & Pro Radar Badge        */}
          {/* ========================================================= */}

          <Link href="/" className="min-w-0 block cursor-pointer">
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
            {/* Flame Logo with Gradient & Glow */}
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-linear-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 shrink-0 ring-1 ring-cyan-300/30">
              <Flame className="w-4.5 h-4.5 sm:w-6 sm:h-6 text-white fill-white/20" />
            </div>

            {/* Brand Title & PRO Radar Badge */}
            <div className="min-w-0">
              <div className="flex items-center gap-1 sm:gap-2">
                <span className="text-sm sm:text-base md:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                  BBT <span className="text-cyan-600 dark:text-cyan-400">SEO TOOL</span>
                </span>
                <span className="inline-flex items-center text-[8px] sm:text-[10px] font-semibold uppercase tracking-wider px-1 sm:px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 whitespace-nowrap shrink-0">
                  PRO Radar
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-600 dark:text-slate-400 hidden sm:block truncate">
                Viral & Outlier Analytics
              </p>
            </div>
          </div>          
          </Link>

          {/* ========================================================= */}
          {/* 2. Right Side: Services Dropdown + Theme + User Menu     */}
          {/* ========================================================= */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Services: {count} active Pill Button & Dropdown */}
            {isMounted && user && (
              <div className="relative" ref={servicesMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsServicesOpen((prev) => !prev)}
                  aria-expanded={isServicesOpen}
                  aria-haspopup="true"
                  aria-label={`Active Services (${assignedApis.length})`}
                  title={`সক্রিয় সার্ভিসসমূহ (${assignedApis.length})`}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap cursor-pointer transition-all active:scale-95 shadow-xs bg-slate-100 hover:bg-slate-200/80 text-slate-800 border border-slate-200 dark:bg-slate-800/90 dark:hover:bg-slate-800 dark:text-slate-100 dark:border-slate-700/80"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  <span>
                    <strong className="font-bold text-cyan-700 dark:text-cyan-400">{assignedApis.length}</strong>
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-500 dark:text-slate-400 transition-transform duration-200 ${
                      isServicesOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {/* Click-to-Open Dropdown Panel */}
                {isServicesOpen && (
                  <div
                    role="menu"
                    aria-orientation="vertical"
                    className="absolute right-0 top-full mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl p-3 z-50 animate-fadeIn ring-1 ring-slate-900/5 dark:ring-white/5"
                  >
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-2 pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span>সক্রিয় সার্ভিসসমূহ ({assignedApis.length})</span>
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    </div>

                    <div className="mt-2 space-y-1 max-h-56 overflow-y-auto pr-0.5">
                      {assignedApis.length > 0 ? (
                        assignedApis.map((api) => (
                          <div
                            key={api.id}
                            className="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100/80 dark:bg-slate-800/60 dark:hover:bg-slate-800 transition-colors"
                          >
                            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                            <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                              {api.name}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="py-3 px-2 text-center text-xs text-slate-500 dark:text-slate-400">
                          কোনো সার্ভিস অ্যাক্টিভ নেই
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Theme Toggle Button (Light / Dark) */}
            <button
              type="button"
              onClick={() => dispatch(toggleTheme())}
              title={
                theme === 'dark'
                  ? 'লাইট মোড চালু করুন (Switch to Light Mode)'
                  : 'ডার্ক মোড চালু করুন (Switch to Dark Mode)'
              }
              className="w-10 h-10 rounded-xl border transition-all cursor-pointer flex items-center justify-center bg-slate-100 hover:bg-slate-200/80 text-slate-700 hover:text-slate-900 border-slate-200/80 shadow-xs dark:bg-slate-900/90 dark:hover:bg-slate-800 dark:text-slate-300 dark:hover:text-white dark:border-slate-800 dark:shadow-none active:scale-95 shrink-0"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-4.5 h-4.5 text-amber-400" />
              ) : (
                <Moon className="w-4.5 h-4.5 text-indigo-600" />
              )}
            </button>

            {/* Icon-Only User Trigger Button & Dropdown Container */}
            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setIsDropdownOpen((prev) => !prev)}
                aria-expanded={isDropdownOpen}
                aria-haspopup="true"
                aria-label="User Account Menu"
                title={user?.user ? `${user.user} (Account Menu)` : 'Account Menu'}
                className={`w-10 h-10 rounded-xl flex items-center justify-center relative cursor-pointer transition-all active:scale-95 shrink-0 border ${
                  isDropdownOpen
                    ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-600 dark:text-cyan-400 ring-2 ring-cyan-500/20 shadow-lg shadow-cyan-500/10'
                    : 'bg-slate-100 hover:bg-slate-200/80 text-slate-700 hover:text-slate-900 border-slate-200/80 shadow-xs dark:bg-slate-900/90 dark:hover:bg-slate-800 dark:text-slate-300 dark:hover:text-white dark:border-slate-800 dark:shadow-none'
                }`}
              >
                {/* User Icon */}
                <User className="w-5 h-5 transition-colors" />

                {/* Small Green Active Status Dot */}
                <span
                  className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#0B0F17]"
                  title="Active Session"
                />
              </button>

              {/* ========================================================= */}
              {/* 3. Interactive User Profile Dropdown Card                 */}
              {/* ========================================================= */}
              {isDropdownOpen && (
                <div
                  role="menu"
                  aria-orientation="vertical"
                  className="absolute right-0 top-full mt-2 sm:mt-3 w-[calc(100vw-2rem)] max-w-xs sm:w-80 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E131F] z-50 text-slate-900 dark:text-slate-100 overflow-hidden ring-1 ring-slate-900/5 dark:ring-white/5 transition-all"
                >
                  {/* A. User Info Header */}
                  <div className="p-3.5 sm:p-4 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
                    <div className="relative shrink-0">
                      <div className="w-10 h-10 rounded-xl bg-linear-to-br from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20 font-bold text-sm">
                        {user?.user ? (
                          user.user.charAt(0).toUpperCase()
                        ) : (
                          <User className="w-5 h-5 text-white" />
                        )}
                      </div>
                      <span
                        className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#0E131F]"
                        title="সক্রিয় সেশন (Active)"
                      />
                    </div>

                    <div className="flex-1 min-w-0 text-left">
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {user?.user || 'Dashboard User'}
                        </h4>
                        <span title="Verified Token Session" className="inline-flex shrink-0">
                          <ShieldCheck className="w-4 h-4 text-emerald-500" />
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[11px] font-mono text-cyan-700 dark:text-cyan-400 bg-cyan-500/10 dark:bg-cyan-500/15 border border-cyan-500/20 px-1.5 py-0.5 rounded-md truncate max-w-[150px]">
                          {maskedTokenDisplay}
                        </span>
                        <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Active
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* B. Subscription Status & Extend Box */}
                  <div className="p-3 sm:p-3.5 mx-3 sm:mx-3.5 my-3 rounded-xl border transition-all bg-slate-50 dark:bg-slate-900/90 border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] uppercase tracking-wider font-bold text-slate-600 dark:text-slate-400">
                        Subscription Plan
                      </span>
                      {/* Plan Badge */}
                      <div
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold border ${
                          isYearly
                            ? 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-400/30'
                            : isTrial
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/30'
                            : 'bg-cyan-50 text-cyan-800 border-cyan-300 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-400/30'
                        }`}
                      >
                        {isYearly ? (
                          <Crown className="w-3 h-3 text-amber-500 dark:text-amber-400 shrink-0" />
                        ) : (
                          <Sparkles className="w-3 h-3 text-cyan-600 dark:text-cyan-400 shrink-0" />
                        )}
                        <span className="truncate max-w-[110px]">{planName}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      {/* Countdown Display */}
                      <div className="flex items-center gap-1.5 text-xs font-semibold">
                        {isExpiringSoon ? (
                          <div className="flex items-center gap-1 text-rose-600 dark:text-rose-400 font-bold">
                            <AlertTriangle className="w-4 h-4 text-amber-500 dark:text-amber-400 shrink-0 animate-bounce" />
                            <span suppressHydrationWarning>
                              {daysRemaining <= 0
                                ? 'Expired'
                                : daysRemaining === 1
                                ? '1 Day Left'
                                : `${daysRemaining}d Left`}
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-slate-700 dark:text-slate-300 font-medium">
                            <Clock className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                            <span suppressHydrationWarning>{daysRemaining} Days Left</span>
                          </div>
                        )}
                      </div>

                      {/* Extend / Renew Button */}
                      <button
                        type="button"
                        onClick={() => {
                          setIsDropdownOpen(false);
                          handleOpenRenew();
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 active:scale-95 shadow-xs ${
                          isExpiringSoon
                            ? 'bg-linear-to-r from-rose-500 to-amber-500 hover:brightness-110 text-slate-950 font-black animate-pulse'
                            : 'bg-cyan-600 hover:bg-cyan-700 text-white dark:bg-cyan-500 dark:hover:bg-cyan-400 dark:text-slate-950'
                        }`}
                        title="Upgrade or Extend Plan"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>{isExpiringSoon ? 'Renew' : 'Extend'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Navigation Items: Dashboard, YouTube SEO, Movie Hub */}
                  <div className="px-3 sm:px-3.5 space-y-1.5 mb-2">
                    {[
                      {
                        href: '/dashboard',
                        label: 'Dashboard',
                        badge: '',
                        badgeClass: '',
                        subtitle: 'সকল ফিচার ওভারভিউ',
                        titleAttr: 'ড্যাশবোর্ড হোম খুলুন',
                        Icon: LayoutDashboard,
                        isActive: pathname === '/dashboard',
                      },
                      {
                        href: '/youtube-seo',
                        label: 'YouTube SEO',
                        badge: 'PRO',
                        badgeClass:
                          'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950',
                        subtitle: 'কীওয়ার্ড রাডার, ট্যাগ ও টাইটেল চেকার',
                        titleAttr: 'ইউটিউব এসইও টুলস ও কিওয়ার্ড রাডার খুলুন',
                        Icon: Sparkles,
                        isActive:
                          pathname === '/youtube-seo' ||
                          Boolean(pathname?.startsWith('/youtube-seo/')),
                      },
                      {
                        href: '/movie',
                        label: 'Movie Hub',
                        badge: 'HD',
                        badgeClass:
                          'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950',
                        subtitle: 'মুভি স্ট্রিমিং ও ডাউনলোড',
                        titleAttr: 'মুভি ও ভিডিও লাইব্রেরি খুলুন',
                        Icon: Film,
                        isActive:
                          pathname === '/movie' ||
                          Boolean(pathname?.startsWith('/movie/')),
                      },
                    ].map((item) => {
                      const ItemIcon = item.Icon;
                      return (
                        <button
                          key={item.href}
                          type="button"
                          onClick={() => {
                            setIsDropdownOpen(false);
                            router.push(item.href);
                          }}
                          title={item.titleAttr}
                          className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                            item.isActive
                              ? 'bg-cyan-500/15 text-cyan-700 border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-400/30 font-semibold'
                              : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-900/60 dark:hover:bg-slate-800/70 dark:text-slate-200 dark:border-slate-800 font-medium'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
                                item.isActive
                                  ? 'bg-cyan-500/20 text-cyan-700 border-cyan-500/30 dark:bg-cyan-400/20 dark:text-cyan-300 dark:border-cyan-400/30'
                                  : 'bg-slate-100 text-slate-600 border-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700/80'
                              }`}
                            >
                              <ItemIcon className="w-3.5 h-3.5" />
                            </div>
                            <div className="text-left min-w-0">
                              <p
                                className={`leading-tight flex items-center gap-1.5 ${
                                  item.isActive
                                    ? 'font-bold text-cyan-800 dark:text-cyan-200'
                                    : 'font-semibold text-slate-800 dark:text-slate-100'
                                }`}
                              >
                                <span className="truncate">{item.label}</span>
                                {item.badge && (
                                  <span
                                    className={`px-1.5 py-0.2 rounded text-[9px] font-black shrink-0 ${item.badgeClass}`}
                                  >
                                    {item.badge}
                                  </span>
                                )}
                              </p>
                              <p
                                className={`text-[10px] truncate ${
                                  item.isActive
                                    ? 'text-cyan-700/80 dark:text-cyan-300/80'
                                    : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {item.subtitle}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {item.isActive && (
                              <span
                                className="w-2 h-2 rounded-full bg-cyan-600 dark:bg-cyan-400"
                                aria-label="Active page"
                              />
                            )}
                            <span
                              className={`text-xs font-mono font-bold ${
                                item.isActive
                                  ? 'text-cyan-700 dark:text-cyan-300'
                                  : 'text-slate-400 dark:text-slate-500'
                              }`}
                            >
                              →
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* D. Saved Videos Button */}
                  <div className="px-3 sm:px-3.5 mb-3">
                    <button
                      type="button"
                      onClick={() => {
                        setIsDropdownOpen(false);
                        setIsSavedModalOpen(true);
                        if (onToggleSaved) onToggleSaved();
                      }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                        showSavedOnly || isSavedModalOpen
                          ? 'bg-cyan-500/15 text-cyan-700 border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-400/30 font-semibold'
                          : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-900/60 dark:hover:bg-slate-800/70 dark:text-slate-200 dark:border-slate-800 font-medium'
                      }`}
                      title={`Saved Videos (${displaySavedCount})`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
                            showSavedOnly || isSavedModalOpen
                              ? 'bg-cyan-500/20 text-cyan-700 border-cyan-500/30 dark:bg-cyan-400/20 dark:text-cyan-300 dark:border-cyan-400/30'
                              : 'bg-slate-100 text-slate-600 border-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700/80'
                          }`}
                        >
                          <Bookmark
                            className={`w-3.5 h-3.5 ${
                              showSavedOnly || isSavedModalOpen
                                ? 'fill-cyan-600 text-cyan-700 dark:fill-cyan-400 dark:text-cyan-300'
                                : ''
                            }`}
                          />
                        </div>
                        <div className="text-left min-w-0">
                          <p
                            className={`leading-tight ${
                              showSavedOnly || isSavedModalOpen
                                ? 'font-bold text-cyan-800 dark:text-cyan-200'
                                : 'font-semibold text-slate-800 dark:text-slate-100'
                            }`}
                          >
                            Saved Videos
                          </p>
                          <p
                            className={`text-[10px] truncate ${
                              showSavedOnly || isSavedModalOpen
                                ? 'text-cyan-700/80 dark:text-cyan-300/80'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            View bookmarked items
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {(showSavedOnly || isSavedModalOpen) && (
                          <span
                            className="w-2 h-2 rounded-full bg-cyan-600 dark:bg-cyan-400"
                            aria-label="Active view"
                          />
                        )}
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold leading-none ${
                            showSavedOnly || isSavedModalOpen
                              ? 'bg-cyan-500/20 text-cyan-800 border border-cyan-500/30 dark:bg-cyan-400/20 dark:text-cyan-200'
                              : 'bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                          }`}
                        >
                          Saved {displaySavedCount}
                        </span>
                      </div>
                    </button>
                  </div>

                  {/* E. Footer Action: Logout Button */}
                  <div className="p-3 sm:p-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/30">
                    <button
                      type="button"
                      onClick={() => {
                        setIsDropdownOpen(false);
                        if (onLogout) {
                          onLogout();
                        } else {
                          dispatch(logout());
                          router.replace('/');
                        }
                      }}
                      title="টোকেন সেশন শেষ করুন ও লগআউট হন"
                      className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/30 transition-all cursor-pointer active:scale-98 shadow-xs"
                    >
                      <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                      <span>লগআউট (Logout)</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Subscription Renewal Modal for Dashboard users */}
      <SubscriptionOrderModal
        isOpen={isRenewModalOpen}
        onClose={() => setIsRenewModalOpen(false)}
        selectedPlan={selectedPlanForRenew}
        onSelectPlan={(p) => setSelectedPlanForRenew(p)}
        allPlans={activePlans}
        ctaConfig={ctaConfig}
      />

      {/* Saved Videos Modal */}
      <SavedModal
        isOpen={isSavedModalOpen}
        onClose={() => setIsSavedModalOpen(false)}
      />
    </>
  );
};
