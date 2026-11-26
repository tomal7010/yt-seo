'use client';

import React from 'react';
import { Eye, Flame, Video, Zap, Award } from 'lucide-react';
import type { KpiStats } from '@/types';
import { formatNumber } from '@/utils/formatters';

interface KpiStatsBarProps {
  stats: KpiStats;
  totalVideosCount: number;
}

export const KpiStatsBar: React.FC<KpiStatsBarProps> = ({ stats, totalVideosCount }) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
      {/* 1. Total Views Card */}
      <div className="bg-white dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-800/80 rounded-2xl p-3 sm:p-4 flex items-center justify-between shadow-sm dark:shadow-none transition-colors duration-250">
        <div className="min-w-0 flex-1 mr-2">
          <p className="text-[11px] sm:text-xs font-semibold text-slate-600 dark:text-slate-400 truncate">
            মোট ভিউ (Total Views)
          </p>
          <p className="text-lg sm:text-2xl font-bold text-slate-950 dark:text-white mt-0.5 sm:mt-1 font-mono">
            {formatNumber(stats.totalViews)}
          </p>
          <span className="text-[10px] sm:text-[11px] text-cyan-700 dark:text-cyan-400 flex items-center gap-1 mt-0.5 sm:mt-1 font-medium truncate">
            <Video className="w-3 h-3 shrink-0" /> {totalVideosCount} টি ভিডিও
          </span>
        </div>
        <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-cyan-50 border border-cyan-200 dark:bg-cyan-500/10 dark:border-cyan-500/20 flex items-center justify-center text-cyan-700 dark:text-cyan-400 shrink-0">
          <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
      </div>

      {/* 2. Avg VPH Card */}
      <div className="bg-white dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-800/80 rounded-2xl p-3 sm:p-4 flex items-center justify-between shadow-sm dark:shadow-none transition-colors duration-250">
        <div className="min-w-0 flex-1 mr-2">
          <p className="text-[11px] sm:text-xs font-semibold text-slate-600 dark:text-slate-400 truncate">
            গড় ভিউ/ঘণ্টা (Avg VPH)
          </p>
          <p className="text-lg sm:text-2xl font-bold text-amber-600 dark:text-amber-400 mt-0.5 sm:mt-1 font-mono">
            {formatNumber(stats.avgVph)}{' '}
            <span className="text-[10px] sm:text-xs font-normal text-slate-600 dark:text-slate-400 font-sans">/hr</span>
          </p>
          <span className="text-[10px] sm:text-[11px] text-amber-700 dark:text-amber-300 flex items-center gap-1 mt-0.5 sm:mt-1 font-medium truncate">
            <Flame className="w-3 h-3 fill-amber-500 dark:fill-amber-400 text-amber-500 dark:text-amber-400 shrink-0" /> ভেলোসিটি
          </span>
        </div>
        <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-amber-50 border border-amber-200 dark:bg-amber-500/10 dark:border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
          <Flame className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
      </div>

      {/* 3. Max Outlier Card */}
      <div className="bg-white dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-800/80 rounded-2xl p-3 sm:p-4 flex items-center justify-between shadow-sm dark:shadow-none transition-colors duration-250">
        <div className="min-w-0 flex-1 mr-2">
          <p className="text-[11px] sm:text-xs font-semibold text-slate-600 dark:text-slate-400 truncate">
            সর্বোচ্চ আউটলায়ার
          </p>
          <p className="text-lg sm:text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-0.5 sm:mt-1 font-mono">
            {stats.maxOutlier}x{' '}
            <span className="text-[10px] sm:text-xs font-normal text-slate-600 dark:text-slate-400 font-sans">Avg</span>
          </p>
          <span className="text-[10px] sm:text-[11px] text-emerald-700 dark:text-emerald-300 flex items-center gap-1 mt-0.5 sm:mt-1 font-medium truncate">
            <Zap className="w-3 h-3 shrink-0" /> চ্যানেলের গড় তুলনায়
          </span>
        </div>
        <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-emerald-50 border border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/20 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
          <Zap className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
      </div>

      {/* 4. Top Engagement Card */}
      <div className="bg-white dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-800/80 rounded-2xl p-3 sm:p-4 flex items-center justify-between shadow-sm dark:shadow-none transition-colors duration-250">
        <div className="min-w-0 flex-1 mr-2">
          <p className="text-[11px] sm:text-xs font-semibold text-slate-600 dark:text-slate-400 truncate">
            টপ এনগেজমেন্ট
          </p>
          <p className="text-lg sm:text-2xl font-bold text-indigo-700 dark:text-indigo-400 mt-0.5 sm:mt-1 font-mono">
            {stats.topEngagement}%
          </p>
          <span className="text-[10px] sm:text-[11px] text-indigo-700 dark:text-indigo-300 flex items-center gap-1 mt-0.5 sm:mt-1 font-medium truncate">
            <Award className="w-3 h-3 shrink-0" /> লাইক + কমেন্ট
          </span>
        </div>
        <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-indigo-50 border border-indigo-200 dark:bg-indigo-500/10 dark:border-indigo-500/20 flex items-center justify-center text-indigo-700 dark:text-indigo-400 shrink-0">
          <Award className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
      </div>
    </div>
  );
};
