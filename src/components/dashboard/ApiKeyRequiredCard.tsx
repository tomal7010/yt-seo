'use client';

import React, { useState } from 'react';
import {
  Key,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  ShieldAlert,
} from 'lucide-react';
import { useAppDispatch } from '@/store/hooks';
import {
  setApiKey,
  fetchVideosThunk,
  fetchTrendingKeywordsThunk,
  setIsApiModalOpen,
} from '@/store/slices/videoSlice';
import { validateYouTubeApiKey } from '@/services/youtubeService';

interface ApiKeyRequiredCardProps {
  featureName?: string;
  onKeySuccess?: (key: string) => void;
  className?: string;
}

export const ApiKeyRequiredCard: React.FC<ApiKeyRequiredCardProps> = ({
  featureName = 'ভাইরাল ভিডিও রাডার ও ট্রেন্ডিং অ্যানালিটিক্স',
  onKeySuccess,
  className = '',
}) => {
  const dispatch = useAppDispatch();
  const [inputKey, setInputKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showInstructions, setShowInstructions] = useState(false);

  const handleVerifyAndConnect = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanKey = inputKey.trim();

    if (!cleanKey) {
      setErrorMessage('অনুগ্রহ করে একটি বৈধ YouTube Data API v3 Key প্রদান করুন।');
      return;
    }

    setIsVerifying(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const check = await validateYouTubeApiKey(cleanKey);

    if (!check.valid) {
      setIsVerifying(false);
      setErrorMessage(check.error || 'YouTube API Key যাচাই ব্যর্থ হয়েছে। দয়া করে সঠিক কী দিন।');
      return;
    }

    // Key is verified and valid! Save to Redux and storage
    dispatch(setApiKey(cleanKey));
    setSuccessMessage('YouTube API Key সফলভাবে যাচাই ও সংযুক্ত হয়েছে! রিয়েল ডেটা আনলক হচ্ছে...');
    setIsVerifying(false);

    if (onKeySuccess) {
      onKeySuccess(cleanKey);
    } else {
      // Immediately trigger fetching of real YouTube data
      dispatch(fetchVideosThunk());
      dispatch(fetchTrendingKeywordsThunk());
    }
  };

  return (
    <div
      className={`rounded-3xl border border-cyan-500/30 bg-white/90 dark:bg-[#0E131F]/90 backdrop-blur-xl p-6 sm:p-10 shadow-2xl relative overflow-hidden transition-all duration-300 ${className}`}
    >
      {/* Background Ambient Glow */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-cyan-500/10 dark:bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-blue-500/10 dark:bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-2xl mx-auto text-center space-y-6">
        {/* Floating Glowing Badge & Lock Icon */}
        <div className="inline-flex relative">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-linear-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-xl shadow-cyan-500/25 ring-4 ring-cyan-500/20 mx-auto">
            <Key className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
          </div>
          <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-amber-500 ring-2 ring-white dark:ring-[#0E131F] flex items-center justify-center text-slate-950 font-bold text-[10px]">
            <Lock className="w-3.5 h-3.5" />
          </span>
        </div>

        {/* Header Titles */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
            <Sparkles className="w-3 h-3 text-cyan-500" />
            <span>১০০% অফিসিয়াল রিয়েল YouTube ডেটা ইঞ্জিন</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            🔑 BBT Secret YT Code প্রয়োজন
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-lg mx-auto">
            <strong className="text-slate-900 dark:text-white font-semibold">{featureName}</strong> দেখতে
            আপনার নিজস্ব BBT Secret YT Code প্রদান করুন। কোনো ডামি বা ফেক ডেটা নেই
            — সমস্ত ভিউজ, VPH, ট্যাগ এবং মেট্রিক্স সরাসরি ইউটিউব থেকে লাইভ লোড করা হবে।
          </p>
        </div>

        {/* Input & Form */}
        <form onSubmit={handleVerifyAndConnect} className="space-y-4 max-w-md mx-auto text-left">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span>BBT Secret YT Code</span>
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="text-[11px] text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer font-medium"
              >
                {showKey ? (
                  <>
                    <EyeOff className="w-3 h-3" /> লুকান
                  </>
                ) : (
                  <>
                    <Eye className="w-3 h-3" /> দেখুন
                  </>
                )}
              </button>
            </label>

            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
                placeholder="AIzaSy..."
                disabled={isVerifying}
                className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-cyan-500/40 transition-colors shadow-inner"
              />
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              এটি নিরাপদভাবে আপনার ব্রাউজারের লোকাল স্টোরেজে সংরক্ষিত থাকে।
            </p>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-300 dark:border-rose-500/30 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300 animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* Success Message */}
          {successMessage && (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-300 dark:border-emerald-500/30 flex items-start gap-2.5 text-xs text-emerald-700 dark:text-emerald-300 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold">{successMessage}</p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-2 pt-1">
            <button
              type="submit"
              disabled={isVerifying || !inputKey.trim()}
              className="w-full py-3 px-5 rounded-xl bg-linear-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:brightness-110 text-white font-extrabold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-cyan-500/25 active:scale-98 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isVerifying ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>YT লাইভ যাচাই করা হচ্ছে...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-white" />
                  <span>ভেরিফাই ও কানেক্ট করুন (Verify & Unlock Real Data)</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => dispatch(setIsApiModalOpen(true))}
              className="w-full py-2 px-4 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Key className="w-3.5 h-3.5 text-cyan-500" />
              <span>BBT Secret Code মডাল খুলুন</span>
            </button>
          </div>
        </form>

        {/* Collapsible Step-by-Step Instructions 
        <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80 max-w-md mx-auto text-left">
          <button
            type="button"
            onClick={() => setShowInstructions(!showInstructions)}
            className="w-full flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
              কীভাবে ১ মিনিটে ফ্রি YouTube Data API Key পাবেন?
            </span>
            {showInstructions ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>

          {showInstructions && (
            <div className="mt-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 space-y-2 leading-relaxed animate-fadeIn">
              <p className="font-semibold text-slate-900 dark:text-white">
                গুগল ক্লাউড থেকে একদম বিনামূল্যে অফিসিয়াল YouTube API Key তৈরি করার নিয়ম:
              </p>
              <ol className="list-decimal list-inside space-y-1.5 pl-1">
                <li>
                  <a
                    href="https://console.cloud.google.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-0.5 font-bold"
                  >
                    Google Cloud Console <ExternalLink className="w-2.5 h-2.5" />
                  </a>{' '}
                  -এ গিয়ে যেকোনো গুগল অ্যাকাউন্ট দিয়ে সাইন-ইন করুন।
                </li>
                <li>একটি নতুন প্রজেক্ট (New Project) তৈরি করুন।</li>
                <li>
                  <strong>APIs & Services &gt; Library</strong>-তে সার্চ করুন{' '}
                  <span className="font-mono text-cyan-600 dark:text-cyan-300">"YouTube Data API v3"</span> এবং
                  <strong>Enable</strong> করুন।
                </li>
                <li>
                  <strong>Credentials</strong> ট্যাবে গিয়ে <strong>Create Credentials &gt; API key</strong> নির্বাচন
                  করুন।
                </li>
                <li>
                  উক্ত API Key কপি করে উপরের বক্সে পেস্ট করুন এবং <strong>'যাচাই ও কানেক্ট করুন'</strong> চাপুন।
                </li>
              </ol>
            </div>
          )}
        </div>*/}
      </div>
    </div>
  );
};
