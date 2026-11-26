'use client';

import React, { useState } from 'react';
import {
  Key,
  X,
  AlertCircle,
  CheckCircle2,
  Trash2,
  Sparkles,
  Loader2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { validateYouTubeApiKey } from '@/services/youtubeService';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  onApiKeyChange: (key: string) => void;
  isLoadingLive: boolean;
  apiError: string;
  isLiveMode?: boolean;
  onFetch: () => void;
  onClearKey?: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({
  isOpen,
  onClose,
  apiKey,
  onApiKeyChange,
  isLoadingLive,
  apiError,
  isLiveMode,
  onFetch,
  onClearKey,
}) => {
  const [showKey, setShowKey] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [validationSuccess, setValidationSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleValidateAndFetch = async () => {
    const cleanKey = apiKey.trim();
    if (!cleanKey) {
      setValidationError('অনুগ্রহ করে একটি BBT Secret YT Code প্রদান করুন।');
      return;
    }

    setIsValidating(true);
    setValidationError(null);
    setValidationSuccess(null);

    const check = await validateYouTubeApiKey(cleanKey);

    if (!check.valid) {
      setIsValidating(false);
      setValidationError(check.error || 'YouTube API Key যাচাই ব্যর্থ হয়েছে। সঠিক কী প্রদান করুন।');
      return;
    }

    setValidationSuccess('YouTube API Key সঠিক! লাইভ ডেটা আনা হচ্ছে...');
    setIsValidating(false);
    onApiKeyChange(cleanKey);
    onFetch();
    onClose();
  };

  const handleClear = () => {
    if (onClearKey) {
      onClearKey();
    } else {
      onApiKeyChange('');
    }
    setValidationError(null);
    setValidationSuccess(null);
    onClose();
  };

  const activeError = validationError || apiError;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-3xl max-w-lg w-[95vw] sm:w-full max-h-[90vh] overflow-y-auto p-4 sm:p-7 space-y-4 sm:space-y-5 shadow-2xl transition-colors duration-250 text-slate-900 dark:text-slate-100 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 sm:pb-4">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-600 dark:text-cyan-400 shrink-0">
              <Key className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                  BBT Secret YT Code
                </h3>
                {isLiveMode && (
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-500/40">
                    Live Active
                  </span>
                )}
              </div>
              <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400">
                অফিসিয়াল BBT Secret YT Code কানেকশন ও লাইভ সার্চ
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] p-2 flex items-center justify-center rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error Alert */}
        {activeError && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-300 dark:border-rose-500/30 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300 animate-fadeIn">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <p className="font-medium">{activeError}</p>
          </div>
        )}

        {/* Success Alert */}
        {validationSuccess && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-300 dark:border-emerald-500/30 flex items-start gap-2.5 text-xs text-emerald-700 dark:text-emerald-300 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <p className="font-medium">{validationSuccess}</p>
          </div>
        )}

        {/* Input Controls */}
        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                BBT Secret YT Code
              </label>
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="text-[11px] text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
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
            </div>

            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => onApiKeyChange(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs font-mono focus:outline-none focus:border-cyan-500 transition-colors"
            />
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              এটি নিরাপদভাবে আপনার ব্রাউজারের লোকাল স্টোরেজে সংরক্ষিত থাকে।
            </p>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
          {apiKey ? (
            <button
              type="button"
              onClick={handleClear}
              className="w-full sm:w-auto px-3.5 py-2.5 sm:py-2 min-h-[40px] rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-500/30 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-500" />
              <span>কী মুছুন (Clear & Disconnect)</span>
            </button>
          ) : (
            <div className="hidden sm:block" />
          )}

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-initial px-4 py-2.5 sm:py-2 min-h-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium cursor-pointer flex items-center justify-center"
            >
              বাতিল
            </button>
            <button
              type="button"
              onClick={handleValidateAndFetch}
              disabled={isLoadingLive || isValidating || !apiKey.trim()}
              className="flex-2 sm:flex-initial px-5 py-2.5 sm:py-2 min-h-[40px] rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-cyan-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoadingLive || isValidating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                  <span>যাচাই করা হচ্ছে...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-white" />
                  <span>যাচাই ও লাইভ ফেচ করুন</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
