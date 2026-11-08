'use client';

import React, { useState, useEffect } from 'react';
import {
  Flame,
  Bookmark,
  Key,
  LogOut,
  ShieldCheck,
  User,
  Clock,
  AlertTriangle,
  Sparkles,
  Crown,
  RefreshCw,
  Code2,
  Sun,
  Moon,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { toggleTheme } from '@/store/slices/themeSlice';
import { fetchSubscriptionPlans } from '@/store/slices/planSlice';
import { calculateDaysRemaining } from '@/services/tokenAuth';
import {
  SubscriptionOrderModal,
  type PlanDetails,
} from '../subscription/SubscriptionOrderModal';
import { SUBSCRIPTION_PLANS } from '../subscription/SubscriptionPlans';

interface NavbarProps {
  savedCount: number;
  showSavedOnly: boolean;
  isLiveMode: boolean;
  onToggleSaved: () => void;
  onOpenCodeModal?: () => void;
  onOpenApiModal: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  savedCount,
  showSavedOnly,
  isLiveMode,
  onToggleSaved,
  onOpenCodeModal,
  onOpenApiModal,
  onLogout,
}) => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const theme = useAppSelector((state) => state.theme.theme);
  const dynamicPlans = useAppSelector((state) => state.plan.plans);
  const ctaConfig = useAppSelector((state) => state.plan.ctaConfig);
  const activePlans = dynamicPlans.length > 0 ? dynamicPlans : SUBSCRIPTION_PLANS;

  useEffect(() => {
    if (dynamicPlans.length === 0) {
      dispatch(fetchSubscriptionPlans());
    }
  }, [dispatch, dynamicPlans.length]);

  const [isRenewModalOpen, setIsRenewModalOpen] = useState<boolean>(false);
  const [selectedPlanForRenew, setSelectedPlanForRenew] = useState<PlanDetails>(
    () => activePlans.find((p) => p.popular) || activePlans[0] || SUBSCRIPTION_PLANS[0]
  );

  // Calculate live countdown metrics
  const daysRemaining = user
    ? typeof user.daysRemaining === 'number'
      ? user.daysRemaining
      : calculateDaysRemaining(user.expiresAt)
    : 0;

  const isExpiringSoon = daysRemaining <= 3;
  const planName = user?.plan || 'Monthly Pro';
  const isYearly = planName.toLowerCase().includes('yearly') || planName.toLowerCase().includes('vip');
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

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800/80 bg-white/95 dark:bg-[#0B0F17]/95 backdrop-blur-xl transition-colors duration-250">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* 1. Left: Brand Logo & Title */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-linear-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 shrink-0 ring-1 ring-cyan-300/30">
              <Flame className="w-5 h-5 sm:w-6 sm:h-6 text-white fill-white/20" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                  BBT <span className="text-cyan-600 dark:text-cyan-400">SEO TOOL</span>
                </span>
                <span className="hidden sm:inline-flex items-center text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
                  PRO Radar
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 hidden xs:block">
                Viral & Outlier Analytics
              </p>
            </div>
          </div>

          {/* 2. Center: Navigation & Quick Shortcuts */}
          <nav className="hidden md:flex items-center gap-2">
            {/* Saved Ideas Toggle */}
            <button
              type="button"
              onClick={onToggleSaved}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                showSavedOnly
                  ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40 shadow-sm shadow-amber-500/10'
                  : 'bg-slate-100 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <Bookmark
                className={`w-3.5 h-3.5 ${
                  showSavedOnly ? 'fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400' : 'text-slate-400'
                }`}
              />
              <span>Saved</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono leading-none ${
                  showSavedOnly
                    ? 'bg-amber-400/30 text-amber-800 dark:text-amber-200'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {savedCount}
              </span>
            </button>

            {/* YouTube Data API Key Status / Trigger */}
            <button
              type="button"
              onClick={onOpenApiModal}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all shadow-sm cursor-pointer ${
                isLiveMode
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/25'
                  : 'bg-slate-100 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <Key
                className={`w-3.5 h-3.5 ${
                  isLiveMode ? 'text-emerald-600 dark:text-emerald-400' : 'text-cyan-600 dark:text-cyan-400'
                }`}
              />
              <span>{isLiveMode ? 'BBT Secret Code Live' : 'BBT Secret Code Setup'}</span>
              <span
                className={`w-2 h-2 rounded-full ${
                  isLiveMode ? 'bg-emerald-500 dark:bg-emerald-400 animate-pulse' : 'bg-slate-400 dark:bg-slate-500'
                }`}
              />
            </button>

            {/* Algorithm Code Modal trigger if provided */}
            {onOpenCodeModal && (
              <button
                type="button"
                onClick={onOpenCodeModal}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-950 dark:hover:text-white transition-all cursor-pointer"
                title="View Algorithm Formula & Code"
              >
                <Code2 className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                <span>Algorithm</span>
              </button>
            )}
          </nav>

          {/* 3. Right: Theme Toggle + Live Subscription Status Badge + User + Logout */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Mobile Tool Shortcuts */}
            <div className="flex md:hidden items-center gap-1">
              <button
                type="button"
                onClick={onToggleSaved}
                className={`p-2 rounded-xl text-xs border transition-all cursor-pointer relative ${
                  showSavedOnly
                    ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40'
                    : 'bg-slate-100 dark:bg-slate-900/90 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                }`}
                title={`Saved Videos (${savedCount})`}
              >
                <Bookmark
                  className={`w-4 h-4 ${
                    showSavedOnly ? 'fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400' : ''
                  }`}
                />
                {savedCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-slate-950 font-bold text-[9px] flex items-center justify-center">
                    {savedCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenApiModal}
                className={`p-2 rounded-xl text-xs border transition-all cursor-pointer ${
                  isLiveMode
                    ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
                    : 'bg-slate-100 dark:bg-slate-900/90 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                }`}
                title="YouTube API Key"
              >
                <Key className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              </button>

              {onOpenCodeModal && (
                <button
                  type="button"
                  onClick={onOpenCodeModal}
                  className="p-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/90 text-slate-700 dark:text-slate-300 cursor-pointer"
                  title="Algorithm"
                >
                  <Code2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                </button>
              )}
            </div>

            {/* Dark Mode / Light Mode Toggle Button */}
            <button
              type="button"
              onClick={() => dispatch(toggleTheme())}
              title={theme === 'dark' ? 'লাইট মোড চালু করুন (Switch to Light Mode)' : 'ডার্ক মোড চালু করুন (Switch to Dark Mode)'}
              className="p-2 sm:px-2.5 sm:py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200 shadow-xs dark:bg-slate-900/90 dark:hover:bg-slate-800 dark:text-slate-300 dark:border-slate-800 dark:shadow-none active:scale-95 shrink-0"
              aria-label="Toggle Dark and Light Mode"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span className="hidden xl:inline text-[11px] font-medium text-amber-400">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-indigo-600" />
                  <span className="hidden xl:inline text-[11px] font-medium text-indigo-600">Dark</span>
                </>
              )}
            </button>

            {/* Live Subscription Status Badge & Countdown */}
            {user && (
              <div
                className={`flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 rounded-xl border transition-all ${
                  isExpiringSoon
                    ? 'bg-linear-to-r from-rose-100 via-amber-100 to-slate-100 dark:from-rose-950/60 dark:via-amber-950/40 dark:to-slate-900 border-rose-300 dark:border-rose-500/50 text-rose-800 dark:text-rose-200 shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-900/90 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                }`}
              >
                {/* Plan Badge */}
                <div
                  className={`flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-lg text-[10px] sm:text-[11px] font-bold border ${
                    isYearly
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-400/30'
                      : isTrial
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-400/30'
                      : 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-400/30'
                  }`}
                >
                  {isYearly ? (
                    <Crown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-500 dark:text-amber-400 shrink-0" />
                  ) : (
                    <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                  )}
                  <span className="truncate max-w-[70px] sm:max-w-none">{planName}</span>
                </div>

                {/* Countdown Display */}
                <div className="flex items-center gap-1 text-[11px] sm:text-xs font-semibold whitespace-nowrap">
                  {isExpiringSoon ? (
                    <div className="flex items-center gap-1 text-rose-600 dark:text-rose-300 font-bold">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 shrink-0 animate-bounce" />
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
                      <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                      <span suppressHydrationWarning>{daysRemaining}d Left</span>
                    </div>
                  )}
                </div>

                {/* Quick Renew Button */}
                {isExpiringSoon ? (
                  <button
                    type="button"
                    onClick={handleOpenRenew}
                    className="ml-0.5 px-2 py-0.5 rounded-lg bg-linear-to-r from-rose-500 to-amber-500 hover:brightness-110 text-slate-950 font-black text-[10px] uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer shadow-sm animate-pulse"
                    title="Renew subscription"
                  >
                    <RefreshCw className="w-2.5 h-2.5" />
                    <span className="hidden xs:inline">Renew</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleOpenRenew}
                    className="ml-0.5 px-1.5 py-0.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 hover:text-slate-900 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 dark:hover:text-white font-medium text-[10px] hidden sm:inline-flex items-center gap-1 transition-colors cursor-pointer"
                    title="Upgrade or Extend Plan"
                  >
                    <span>Extend</span>
                  </button>
                )}
              </div>
            )}

            {/* Authenticated User Identity Pill (Desktop XL) */}
            {user && (
              <div className="hidden xl:flex items-center gap-2 bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-left">
                <div className="w-6 h-6 rounded-lg bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center text-cyan-600 dark:text-cyan-300 shrink-0">
                  <User className="w-3.5 h-3.5" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 leading-none truncate max-w-[110px]">
                    {user.user}
                  </span>
                  <span className="text-[9px] font-mono text-cyan-600 dark:text-cyan-400/80 leading-none mt-0.5">
                    {user.maskedToken || user.token}
                  </span>
                </div>
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400 ml-0.5 shrink-0" />
              </div>
            )}

            {/* Logout Button */}
            <button
              onClick={onLogout}
              title="টোকেন সেশন শেষ করুন ও লগআউট হন"
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-semibold bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-300 hover:text-rose-700 dark:hover:text-rose-200 border border-rose-300 dark:border-rose-500/30 transition-all cursor-pointer active:scale-95 shrink-0"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">লগআউট</span>
              <span className="sm:hidden text-[11px]">Exit</span>
            </button>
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
    </>
  );
};
