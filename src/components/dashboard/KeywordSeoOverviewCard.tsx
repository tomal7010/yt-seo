'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  TrendingUp,
  Flame,
  Copy,
  Check,
  Zap,
  BarChart2,
  Video,
  X,
  ShieldCheck,
  Search,
} from 'lucide-react';
import type { KeywordSeoMetrics } from '@/types';

interface KeywordSeoOverviewCardProps {
  metrics: KeywordSeoMetrics;
  onFilterVideos: (keyword: string) => void;
  onClear?: () => void;
  className?: string;
}

export const KeywordSeoOverviewCard: React.FC<KeywordSeoOverviewCardProps> = ({
  metrics,
  onFilterVideos,
  onClear,
  className = '',
}) => {
  const [copiedTags, setCopiedTags] = useState(false);
  const [copiedTagItem, setCopiedTagItem] = useState<string | null>(null);

  const handleCopyAllTags = () => {
    const text = metrics.recommendedTags.join(', ');
    navigator.clipboard.writeText(text);
    setCopiedTags(true);
    setTimeout(() => setCopiedTags(null as unknown as boolean), 2200);
  };

  const handleCopySingleTag = (tag: string) => {
    navigator.clipboard.writeText(tag);
    setCopiedTagItem(tag);
    setTimeout(() => setCopiedTagItem(null), 1800);
  };

  const getOpportunityColor = (score: number) => {
    if (score >= 80) {
      return {
        bg: 'from-emerald-50 via-teal-50/40 to-white dark:from-emerald-950/20 dark:via-teal-950/20 dark:to-cyan-950/20',
        border: 'border-emerald-200 dark:border-emerald-500/40',
        text: 'text-emerald-800 dark:text-emerald-300',
        badge: 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950',
        label: 'চমৎকার সুযোগ (High Opportunity)',
      };
    }
    if (score >= 60) {
      return {
        bg: 'from-cyan-50 via-blue-50/40 to-white dark:from-cyan-950/20 dark:via-blue-950/20 dark:to-indigo-950/20',
        border: 'border-cyan-200 dark:border-cyan-500/40',
        text: 'text-cyan-800 dark:text-cyan-300',
        badge: 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950',
        label: 'ভালো সুযোগ (Good Opportunity)',
      };
    }
    return {
      bg: 'from-amber-50 via-orange-50/40 to-white dark:from-amber-950/20 dark:via-orange-950/20 dark:to-rose-950/20',
      border: 'border-amber-200 dark:border-amber-500/40',
      text: 'text-amber-800 dark:text-amber-300',
      badge: 'bg-amber-600 text-white dark:bg-amber-500 dark:text-slate-950',
      label: 'মাঝারি প্রতিযোগিতা (Competitive)',
    };
  };

  const oppTheme = getOpportunityColor(metrics.opportunityScore);

  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 transition-all duration-300 bg-linear-to-b ${oppTheme.bg} ${oppTheme.border} shadow-lg backdrop-blur-xl ${className}`}
    >
      {/* 1. Header: Keyword, Opportunity Badge, and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/60 dark:border-slate-800/80">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 shadow-sm">
            <Sparkles className="w-5 h-5 text-cyan-500" />
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                {metrics.region === 'BD' ? '🇧🇩 বাংলাদেশ' : '🌍 গ্লোবাল'}
              </span>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
                &ldquo;{metrics.keyword}&rdquo;
              </h3>
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
                লাইভ SEO অ্যানালাইসিস
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              ইউটিউব অ্যালগরিদম ও সার্চ সিগন্যাল অনুযায়ী রিয়েল-টাইম কিওয়ার্ড অডিট রিপোর্ট
            </p>
          </div>
        </div>

        {/* Opportunity Score Pill & Clear Button */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="text-right">
              <div className="text-[10px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                সুযোগ স্কোর (Opportunity)
              </div>
              <div className="text-xs font-bold text-slate-900 dark:text-slate-200">
                {oppTheme.label}
              </div>
            </div>
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm ${oppTheme.badge} shadow-xs font-mono`}
            >
              {metrics.opportunityScore}
            </div>
          </div>

          {onClear && (
            <button
              onClick={onClear}
              title="অ্যানালাইসিস বন্ধ করুন"
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/60 dark:hover:bg-slate-800 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors cursor-pointer border border-slate-200 dark:border-slate-700/60"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* 2. Key Metrics Grid: 4 Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 py-4">
        {/* Metric 1: Monthly Search Volume */}
        <div className="p-3 sm:p-3.5 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200/90 dark:border-slate-800/80 space-y-1">
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
            <span className="text-[11px] font-semibold uppercase">মাসিক সার্চ ভলিউম</span>
            <Search className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-500" />
          </div>
          <div className="text-lg sm:text-xl font-black text-slate-900 dark:text-white font-mono">
            {metrics.searchVolume}
          </div>
          <div className="text-[10px] text-slate-600 dark:text-slate-400">
            ইউটিউব সার্চ ভেলোসিটি
          </div>
        </div>

        {/* Metric 2: Growth Trend */}
        <div className="p-3 sm:p-3.5 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200/90 dark:border-slate-800/80 space-y-1">
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
            <span className="text-[11px] font-semibold uppercase">গ্রোথ ট্রেন্ড</span>
            <TrendingUp className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-500" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-lg sm:text-xl font-black text-cyan-700 dark:text-cyan-400 font-mono">
              {metrics.growth}
            </span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-rose-50 text-rose-800 border border-rose-200 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/25 flex items-center gap-0.5">
              <Zap className="w-2.5 h-2.5 fill-rose-500 text-rose-500" />
              {metrics.velocity}
            </span>
          </div>
          <div className="text-[10px] text-slate-600 dark:text-slate-400">
            সাম্প্রতিক ভিউয়ার আগ্রহ
          </div>
        </div>

        {/* Metric 3: Competition Level */}
        <div className="p-3 sm:p-3.5 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200/90 dark:border-slate-800/80 space-y-1">
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
            <span className="text-[11px] font-semibold uppercase">কম্পিটিশন লেভেল</span>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-500" />
          </div>
          <div className="flex items-center gap-1.5">
            {metrics.competition === 'Low' ? (
              <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Low (সহজ র‍্যাঙ্ক)
              </span>
            ) : metrics.competition === 'Medium' ? (
              <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/25">
                Medium (মাঝারি)
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-500/15 dark:text-slate-300 dark:border-slate-500/25">
                High (কঠিন)
              </span>
            )}
          </div>
          <div className="text-[10px] text-slate-600 dark:text-slate-400">
            {metrics.competition === 'Low'
              ? 'নতুন চ্যানেলের জন্য দ্রুত র‍্যাঙ্কের সুযোগ'
              : 'উচ্চমানের কনটেন্ট প্রয়োজন'}
          </div>
        </div>

        {/* Metric 4: Viral Potential & Difficulty */}
        <div className="p-3 sm:p-3.5 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200/90 dark:border-slate-800/80 space-y-1">
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
            <span className="text-[11px] font-semibold uppercase">ভাইরাল স্কোর / ডিফিকাল্টি</span>
            <BarChart2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-500" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-lg sm:text-xl font-black text-amber-600 dark:text-amber-400 font-mono">
              {metrics.viralPotentialScore}/100
            </span>
            <span className="text-[11px] text-slate-600 dark:text-slate-400 font-mono">
              Diff: {metrics.seoDifficulty}/100
            </span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1">
            <div
              className="bg-linear-to-r from-cyan-500 to-amber-500 h-full rounded-full"
              style={{ width: `${metrics.viralPotentialScore}%` }}
            />
          </div>
        </div>
      </div>

      {/* 3. Recommended Tags Box & Batch Copy */}
      <div className="pt-3 border-t border-slate-200/60 dark:border-slate-800/80 space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
            <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span>সুপারিশকৃত ইউটিউব ভাইরাল ট্যাগসমূহ ({metrics.recommendedTags.length}টি)</span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleCopyAllTags}
              className="w-full sm:w-auto min-h-[38px] px-3.5 py-1.5 rounded-xl bg-linear-to-r from-cyan-600 to-blue-600 text-white dark:from-cyan-500 dark:to-blue-600 dark:text-slate-950 hover:brightness-110 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm shadow-cyan-500/20 cursor-pointer"
            >
              {copiedTags ? (
                <>
                  <Check className="w-3.5 h-3.5 stroke-3 text-white dark:text-slate-950" />
                  <span>সবগুলো ট্যাগ কপি হয়েছে!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-white dark:text-slate-950" />
                  <span>১-ক্লিকে সব ভাইরাল ট্যাগ কপি করুন</span>
                </>
              )}
            </button>

            <button
              onClick={() => onFilterVideos(metrics.keyword)}
              className="w-full sm:w-auto min-h-[38px] px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-slate-200 dark:border-slate-700"
            >
              <Video className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-500" />
              <span>ভিডিওগুলো দেখুন</span>
            </button>
          </div>
        </div>

        {/* Tags List */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {metrics.recommendedTags.map((tag, idx) => (
            <button
              key={idx}
              onClick={() => handleCopySingleTag(tag)}
              className="px-2.5 py-1 rounded-lg text-xs font-mono bg-white dark:bg-slate-900/90 text-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-cyan-500/60 dark:hover:border-cyan-500/60 transition-all cursor-pointer flex items-center gap-1 group/tag shadow-2xs"
              title="কপি করতে ক্লিক করুন"
            >
              <span>{tag}</span>
              {copiedTagItem === tag ? (
                <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-500 stroke-3" />
              ) : (
                <Copy className="w-2.5 h-2.5 opacity-60 group-hover/tag:opacity-100 text-slate-600 dark:text-slate-400" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
