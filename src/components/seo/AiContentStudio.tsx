'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Sparkles,
  Copy,
  Check,
  Video,
  Smartphone,
  Key,
  RefreshCw,
  Loader2,
  Tag,
  Zap,
  CheckCircle2,
  AlertCircle,
  X,
  Eye,
  EyeOff,
  Flame,
  FileText,
  Palette,
} from 'lucide-react';
import { LanguageSelector } from './LanguageSelector';
import { ToneSelector } from './ToneSelector';
import { getLanguageDisplayName } from '@/constants/languages';
import { getToneDisplayName } from '@/constants/creatorTones';
import type {
  AiGeneratedContent,
  VideoFormat,
  OutputLanguage,
  CreatorTone,
  AiContentApiResponse,
  AiKeyStatusResponse,
} from '@/types';

interface AiContentStudioProps {
  initialTopic?: string;
  initialNiche?: string;
  onClearInitialTopic?: () => void;
}

const PRESET_TOPIC_SUGGESTIONS = [
  'AI Video Editing Full Tutorial 2026',
  'ঘরে বসে ইউটিউব চ্যানেল খুলে ইনকাম',
  'Top 5 AI Tools Every Creator Needs',
  'YouTube Shorts Viral Algorithm Secrets',
  'বাজেট স্মার্টফোন রিভিউ ও ক্যামেরা টেস্ট',
  'Freelancing Complete Roadmap for Beginners',
];

export const AiContentStudio: React.FC<AiContentStudioProps> = ({
  initialTopic = '',
  initialNiche = '',
  onClearInitialTopic,
}) => {
  // Input State
  const [topic, setTopic] = useState<string>(initialTopic);
  const [niche, setNiche] = useState<string>(initialNiche);
  const [videoFormat, setVideoFormat] = useState<VideoFormat>('LONG');
  const [language, setLanguage] = useState<OutputLanguage>('bn');
  const [tone, setTone] = useState<CreatorTone>('storytelling');

  // API Key State
  const [apiKey, setLocalApiKey] = useState<string>('');
  const [hasServerKey, setHasServerKey] = useState<boolean>(false);
  const [isKeyChecking, setIsKeyChecking] = useState<boolean>(true);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState<boolean>(false);
  const [keyInput, setKeyInput] = useState<string>('');
  const [showKeyText, setShowKeyText] = useState<boolean>(false);
  const [keySaveSuccess, setKeySaveSuccess] = useState<boolean>(false);

  // Generation & Results State
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [generatedContent, setGeneratedContent] = useState<AiGeneratedContent | null>(null);

  // Copy Feedback State
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Sync initialTopic prop when passed from external triggers (e.g. Trending Keywords row click)
  useEffect(() => {
    if (initialTopic) {
      setTopic(initialTopic);
      if (initialNiche) {
        setNiche(initialNiche);
      }
      if (onClearInitialTopic) {
        onClearInitialTopic();
      }
    }
  }, [initialTopic, initialNiche, onClearInitialTopic]);

  // Load API Key from localStorage & check server environment key
  useEffect(() => {
    try {
      const storedKey = localStorage.getItem('yt_gemini_api_key') || '';
      if (storedKey) {
        setLocalApiKey(storedKey);
        setKeyInput(storedKey);
      }
    } catch {
      // Storage access error handling
    }

    // Check if server already has GEMINI_API_KEY
    fetch('/api/ai-content')
      .then((res) => res.json())
      .then((data: AiKeyStatusResponse) => {
        if (data && typeof data.serverKeyConfigured === 'boolean') {
          setHasServerKey(data.serverKeyConfigured);
        }
      })
      .catch(() => {
        // Silently catch network check errors
      })
      .finally(() => {
        setIsKeyChecking(false);
      });
  }, []);

  // Save or update custom API key
  const handleSaveApiKey = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = keyInput.trim();
    if (!clean) {
      try {
        localStorage.removeItem('yt_gemini_api_key');
      } catch {
        // Safe catch
      }
      setLocalApiKey('');
      setIsApiKeyModalOpen(false);
      return;
    }

    try {
      localStorage.setItem('yt_gemini_api_key', clean);
    } catch {
      // Safe catch
    }
    setLocalApiKey(clean);
    setKeySaveSuccess(true);
    setTimeout(() => {
      setKeySaveSuccess(false);
      setIsApiKeyModalOpen(false);
    }, 1200);
  };

  const handleClearApiKey = () => {
    try {
      localStorage.removeItem('yt_gemini_api_key');
    } catch {
      // Safe catch
    }
    setLocalApiKey('');
    setKeyInput('');
  };

  // Copy to clipboard helper
  const handleCopy = useCallback((text: string, identifier: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(identifier);
    setTimeout(() => {
      setCopiedKey((prev) => (prev === identifier ? null : prev));
    }, 2000);
  }, []);

  // Copy entire content package
  const handleCopyFullPackage = () => {
    if (!generatedContent) return;

    const titlesBlock = generatedContent.viralTitles
      .map((t, idx) => `${idx + 1}. ${t.title} (CTR: ${t.estimatedCtr}%) - ${t.hookExplanation}`)
      .join('\n');

    const bodyPointsBlock = generatedContent.script.bodyPoints
      .map(
        (bp, idx) =>
          `Point ${idx + 1}: ${bp.pointTitle}\n[Visual Cue: ${bp.visualCue || 'Standard'}]\n${bp.narration}`
      )
      .join('\n\n');

    const thumbnailBlock = generatedContent.thumbnailIdeas
      .map(
        (th, idx) =>
          `Concept ${idx + 1}: ${th.conceptTitle}\nOverlay: "${th.textOverlay}"\nColors: ${th.colorPalette}\nVisual: ${th.visualDescription}`
      )
      .join('\n\n');

    const fullPackageText = `=========================================
🔥 YOUTUBE VIRAL CONTENT PACKAGE
Topic: ${generatedContent.topic}
Format: ${generatedContent.videoFormat} | Language: ${getLanguageDisplayName(generatedContent.language)} | Tone: ${getToneDisplayName(generatedContent.tone)}
=========================================

🎯 TOP 5 HIGH-CTR VIRAL TITLES:
${titlesBlock}

=========================================
🎬 HIGH-RETENTION VIDEO SCRIPT:

[0:00 - HOOK]
Visual Cue: ${generatedContent.script.hookVisualCue || 'Pattern Interrupt'}
${generatedContent.script.hook}

[0:15 - INTRO]
Visual Cue: ${generatedContent.script.introVisualCue || 'Value Promise'}
${generatedContent.script.intro}

[BODY CONTENT]
${bodyPointsBlock}

[OUTRO & CTA]
Visual Cue: ${generatedContent.script.outroVisualCue || 'End Screen'}
${generatedContent.script.ctaAndOutro}

=========================================
🖼️ THUMBNAIL CONCEPTS:
${thumbnailBlock}

=========================================
📝 SEO DESCRIPTION:
${generatedContent.seoDescription}

=========================================
🏷️ 15 VIRAL TAGS:
${generatedContent.tags}
`;

    handleCopy(fullPackageText, 'full-package');
  };

  // Generate Content Trigger
  const handleGenerateContent = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!topic.trim()) {
      setError('অনুগ্রহ করে আপনার ভিডিও টপিক বা আইডিয়াটি লিখুন।');
      return;
    }

    if (!hasServerKey && !apiKey) {
      setError('AI কন্টেন্ট তৈরি করতে অনুগ্রহ করে আপনার BBT AI Secret Code দিন।');
      setIsApiKeyModalOpen(true);
      return;
    }

    setIsLoading(true);
    setError(null);
    setLoadingStep('ভাইরাল টাইটেল ও সাইকোলজিক্যাল হুক জেনারেট হচ্ছে...');

    const stepTimer1 = setTimeout(() => {
      setLoadingStep('হাই-রিটেনশন ভিডিও স্ক্রিপ্ট ও কথা বলার স্টোরি তৈরি হচ্ছে...');
    }, 2800);

    const stepTimer2 = setTimeout(() => {
      setLoadingStep('হাই-কনট্রাস্ট থাম্বনেইল আইডিয়া ও এসইও ডেসক্রিপশন সাজানো হচ্ছে...');
    }, 6000);

    try {
      const response = await fetch('/api/ai-content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey ? { 'x-gemini-api-key': apiKey } : {}),
        },
        body: JSON.stringify({
          topic: topic.trim(),
          niche: niche.trim() || undefined,
          videoFormat,
          language,
          tone,
          apiKey: apiKey || undefined,
        }),
      });

      const data = (await response.json()) as AiContentApiResponse;

      if (!response.ok || !data.success || !data.data) {
        if (response.status === 401 || data.error === 'AI_KEY_REQUIRED') {
          setError(data.message || 'AI কন্টেন্ট তৈরি করতে একটি বৈধ BBT AI Secret Code দিন।');
          setIsApiKeyModalOpen(true);
        } else {
          setError(data.message || 'কন্টেন্ট জেনারেশন ব্যর্থ হয়েছে। আবার চেষ্টা করুন।');
        }
        return;
      }

      setGeneratedContent(data.data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'সার্ভারের সাথে সংযোগ বিচ্ছিন্ন হয়েছে।';
      setError(msg);
    } finally {
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      setIsLoading(false);
      setLoadingStep('');
    }
  };

  const isKeyReady = hasServerKey || Boolean(apiKey);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* 1. Header Banner & API Key Status */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E131F]/90 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-linear-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white shadow-md shadow-purple-500/25">
              <Sparkles className="w-5 h-5 fill-white/20" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
                  AI কন্টেন্ট স্টুডিও (AI Content Studio)
                </h2>
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-linear-to-r from-purple-500/20 to-pink-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30">
                  <Zap className="w-2.5 h-2.5 fill-current" /> Pro AI
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                হাই-সিটিআর টাইটেল, রিটেনশন স্ক্রিপ্ট, থাম্বনেইল কনসেপ্ট ও কমপ্লিট ইউটিউব এসইও প্যাকেজ
              </p>
            </div>
          </div>

          {/* API Key Status Pill / Setup Button */}
          <div className="flex items-center gap-2 shrink-0">
            {isKeyChecking ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs text-slate-500">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>কী স্ট্যাটাস লোড হচ্ছে...</span>
              </div>
            ) : isKeyReady ? (
              <button
                type="button"
                onClick={() => setIsApiKeyModalOpen(true)}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-emerald-300 dark:border-emerald-500/40 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 text-emerald-800 dark:text-emerald-300 text-xs font-bold transition-all cursor-pointer active:scale-95 shadow-xs"
                title="BBT AI Secret Code পরিবর্তন বা চেক করুন"
              >
                <div className="relative flex items-center justify-center">
                  <Key className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                </div>
                <span>
                  {hasServerKey && !apiKey
                    ? '🟢 BBT AI Secret Code Active'
                    : '🟢 BBT AI Secret Code Connected'}
                </span>
                <span className="text-[10px] uppercase font-bold opacity-75">Config</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsApiKeyModalOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-amber-300 dark:border-amber-500/40 bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 text-amber-900 dark:text-amber-300 text-xs font-bold transition-all cursor-pointer active:scale-95 shadow-xs"
              >
                <Key className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>🔑 BBT AI Secret Code দিন</span>
              </button>
            )}
          </div>
        </div>
      </div>


      {/* 2. Creator Control Panel */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E131F] p-5 sm:p-6 shadow-xs space-y-6">
        <form onSubmit={handleGenerateContent} className="space-y-5">
          {/* Topic Input */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                ভিডিও টপিক বা কনসেপ্ট আইডিয়া (Topic / Video Idea)
              </span>
             
            </label>
            <div className="relative">
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="যেমন: ঘরে বসে AI দিয়ে ভিডিও এডিটিং শিখুন অথবা Freelancing Roadmap 2026..."
                className="w-full pl-4 pr-10 py-3 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
              />
              {topic && (
                <button
                  type="button"
                  onClick={() => setTopic('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Quick Topic Chips */}
            <div className="flex items-center gap-1.5 flex-wrap pt-1">
              <span className="text-[10px] font-bold uppercase text-slate-500">আইডিয়া:</span>
              {PRESET_TOPIC_SUGGESTIONS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTopic(preset)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60 transition-all cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Configuration Grid: Video Format, Language, Creator Tone */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {/* 1. Video Format */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Video className="w-3.5 h-3.5 text-blue-500" />
                ভিডিও ফরম্যাট (Format)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setVideoFormat('LONG')}
                  className={`px-3 py-2.5 rounded-xl border text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    videoFormat === 'LONG'
                      ? 'bg-blue-50 border-blue-400 text-blue-800 dark:bg-blue-500/15 dark:border-blue-500 dark:text-blue-300 shadow-xs ring-1 ring-blue-500/20'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-900/60 dark:hover:bg-slate-800 dark:border-slate-800 dark:text-slate-400'
                  }`}
                >
                  <Video className="w-4 h-4" />
                  <span>লং ভিডিও (8–15 min)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setVideoFormat('SHORTS')}
                  className={`px-3 py-2.5 rounded-xl border text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    videoFormat === 'SHORTS'
                      ? 'bg-pink-50 border-pink-400 text-pink-800 dark:bg-pink-500/15 dark:border-pink-500 dark:text-pink-300 shadow-xs ring-1 ring-pink-500/20'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-900/60 dark:hover:bg-slate-800 dark:border-slate-800 dark:text-slate-400'
                  }`}
                >
                  <Smartphone className="w-4 h-4" />
                  <span>ইউটিউব শর্টস (60s)</span>
                </button>
              </div>
            </div>

            {/* 2. Output Language */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-purple-500" />
                  আউটপুট ভাষা (Output Language)
                </span>
                <span className="text-[10px] text-purple-600 dark:text-purple-400 font-bold">
                  ১০০+ বৈশ্বিক ভাষা
                </span>
              </label>
              <LanguageSelector
                value={language}
                onChange={(newLang) => setLanguage(newLang as OutputLanguage)}
              />
            </div>

            {/* 3. Creator Tone */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-amber-500" />
                  ক্রিয়েটর টোন (Tone & Style)
                </span>
                <span className="text-[10px] text-amber-600 dark:text-amber-400 font-bold">
                  ৩০+ ক্রিয়েটর স্টাইল
                </span>
              </label>
              <ToneSelector
                value={tone}
                onChange={(newTone) => setTone(newTone as CreatorTone)}
              />
            </div>
          </div>

          {/* Error Notice */}
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Action Trigger Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading || !topic.trim()}
              className="w-full py-3.5 px-6 rounded-xl bg-linear-to-r from-purple-600 via-pink-600 to-rose-600 hover:from-purple-500 hover:via-pink-500 hover:to-rose-500 text-white font-black text-sm tracking-wide shadow-lg shadow-purple-500/25 transition-all cursor-pointer disabled:opacity-50 active:scale-98 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{loadingStep || 'AI কন্টেন্ট তৈরি হচ্ছে...'}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 fill-white/20" />
                  <span> এক্সপার্ট কন্টেন্ট তৈরি করুন (Generate Content)</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* 4. Generated Content Output Section */}
      {generatedContent && (
        <div className="space-y-6 animate-fadeIn">
          {/* Top Sticky-like Summary & Quick Actions */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-linear-to-r from-purple-500/10 via-pink-500/10 to-rose-500/10 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-black uppercase text-purple-700 dark:text-purple-300">
                  {generatedContent.videoFormat === 'SHORTS' ? '⚡ 60s Shorts' : '🎬 Long Video'}
                </span>
                <span className="text-xs text-slate-500">•</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300">
                  {getLanguageDisplayName(generatedContent.language)}
                </span>
                <span className="text-xs text-slate-500">•</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                  {getToneDisplayName(generatedContent.tone)}
                </span>
                <span className="text-xs text-slate-500">•</span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {generatedContent.script.estimatedDuration}
                </span>
                <span className="text-xs text-slate-500">•</span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {generatedContent.viralTitles.length}টি ভাইরাল টাইটেল
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white mt-1 line-clamp-1">
                {generatedContent.topic}
              </h3>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleCopyFullPackage}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-purple-500/25 transition-all cursor-pointer active:scale-95"
              >
                {copiedKey === 'full-package' ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-300" />
                    <span>পুরো প্যাকেজ কপি হয়েছে!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>📋 পুরো প্যাকেজ কপি করুন</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleGenerateContent}
                disabled={isLoading}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold transition-all cursor-pointer active:scale-95"
                title="পুনরায় তৈরি করুন"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Section 1: 5 Viral Titles */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E131F] p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-rose-500/15 flex items-center justify-center text-rose-600 dark:text-rose-400">
                  <Flame className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">
                    ৫টি হাই-CTR ভাইরাল টাইটেল ও সাইকোলজিক্যাল হুক
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    ইউটিউব অ্যালগরিদম ও ভিউয়ারদের ক্লিকের হার (CTR) বাড়ানোর জন্য টেস্টেড প্যাটার্ন
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              {generatedContent.viralTitles.map((t, idx) => (
                <div
                  key={`title-${idx}`}
                  className="rounded-xl p-3.5 border border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:border-purple-500/40 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-700 dark:text-purple-300 font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                        {t.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
                        <span className="font-semibold text-purple-600 dark:text-purple-400">
                          সাইকোলজিক্যাল ট্রিগার:
                        </span>
                        <span>{t.hookExplanation}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-3 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-200 dark:border-slate-800">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30 text-[11px] font-mono font-bold">
                      <Zap className="w-3 h-3 text-emerald-500" />
                      <span>CTR {t.estimatedCtr}%</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopy(t.title, `title-${idx}`)}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white transition-all cursor-pointer text-xs flex items-center gap-1 font-bold"
                      title="টাইটেল কপি করুন"
                    >
                      {copiedKey === `title-${idx}` ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span className="text-emerald-600 dark:text-emerald-400 text-[10px]">
                            কপি হয়েছে
                          </span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span className="text-[10px]">কপি</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: High-Retention Video Script */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E131F] p-5 sm:p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-500/15 flex items-center justify-center text-blue-600 dark:text-blue-400">
                  <Video className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">
                    হাই-রিটেনশন ভিডিও স্ক্রিপ্ট (Full Retention Script)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    প্যাটার্ন-ইন্টারাপ্ট হুক, ভ্যালু প্রমিস, ধাপে ধাপে গল্প এবং কনভার্টিং সিটিএ
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const fullScript = `[0:00 - HOOK]\n${generatedContent.script.hook}\n\n[0:15 - INTRO]\n${generatedContent.script.intro}\n\n[BODY POINTS]\n${generatedContent.script.bodyPoints.map((bp, i) => `Point ${i + 1}: ${bp.pointTitle}\n${bp.narration}`).join('\n\n')}\n\n[CTA & OUTRO]\n${generatedContent.script.ctaAndOutro}`;
                  handleCopy(fullScript, 'full-script');
                }}
                className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 self-start sm:self-auto"
              >
                {copiedKey === 'full-script' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span>স্ক্রিপ্ট কপি হয়েছে</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>পুরো স্ক্রিপ্ট কপি</span>
                  </>
                )}
              </button>
            </div>

            {/* Script Breakdown Boxes */}
            <div className="space-y-4">
              {/* 1. Hook */}
              <div className="rounded-xl border border-amber-300/80 dark:border-amber-500/30 bg-amber-50/50 dark:bg-amber-500/5 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 font-black text-[10px] uppercase">
                      0:00 - 0:15 Hook
                    </span>
                    <span className="text-xs font-bold text-amber-900 dark:text-amber-300">
                      প্যাটার্ন ইন্টারাপ্ট হুক (Pattern Interrupt)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(generatedContent.script.hook, 'script-hook')}
                    className="text-xs text-amber-800 dark:text-amber-400 hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    {copiedKey === 'script-hook' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>কপি হুক</span>
                  </button>
                </div>
                <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                  {generatedContent.script.hook}
                </p>
                {generatedContent.script.hookVisualCue && (
                  <div className="mt-2 pt-2 border-t border-amber-200 dark:border-amber-500/20 text-[11px] text-amber-800 dark:text-amber-400 flex items-center gap-1.5">
                    <CameraIcon className="w-3.5 h-3.5" />
                    <span className="font-bold">ভিজ্যুয়াল কিউ (B-roll):</span>
                    <span>{generatedContent.script.hookVisualCue}</span>
                  </div>
                )}
              </div>

              {/* 2. Intro */}
              <div className="rounded-xl border border-blue-200 dark:border-blue-500/30 bg-blue-50/50 dark:bg-blue-500/5 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-blue-500 text-white font-black text-[10px] uppercase">
                      0:15 - 0:45 Intro
                    </span>
                    <span className="text-xs font-bold text-blue-900 dark:text-blue-300">
                      ভ্যালু প্রমিস ও রিটেনশন লুপ (Value Promise)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(generatedContent.script.intro, 'script-intro')}
                    className="text-xs text-blue-800 dark:text-blue-400 hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    {copiedKey === 'script-intro' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>কপি ইন্ট্রো</span>
                  </button>
                </div>
                <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  {generatedContent.script.intro}
                </p>
                {generatedContent.script.introVisualCue && (
                  <div className="mt-2 pt-2 border-t border-blue-200 dark:border-blue-500/20 text-[11px] text-blue-800 dark:text-blue-400 flex items-center gap-1.5">
                    <CameraIcon className="w-3.5 h-3.5" />
                    <span className="font-bold">ভিজ্যুয়াল কিউ:</span>
                    <span>{generatedContent.script.introVisualCue}</span>
                  </div>
                )}
              </div>

              {/* 3. Body Points */}
              <div className="space-y-3">
                <h5 className="text-xs font-black uppercase text-slate-600 dark:text-slate-400 tracking-wider">
                  মূল পর্ব ও গল্প (Storytelling / Core Points)
                </h5>
                {generatedContent.script.bodyPoints.map((bp, idx) => (
                  <div
                    key={`body-point-${idx}`}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-md bg-purple-500 text-white font-bold text-[10px] flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <h6 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                          {bp.pointTitle}
                        </h6>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(bp.narration, `bp-${idx}`)}
                        className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 cursor-pointer"
                      >
                        {copiedKey === `bp-${idx}` ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                        <span className="text-[10px]">কপি</span>
                      </button>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                      {bp.narration}
                    </p>
                    {bp.visualCue && (
                      <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
                        <CameraIcon className="w-3.5 h-3.5" />
                        <span className="font-bold">ভিজ্যুয়াল ডিরেকশন:</span>
                        <span>{bp.visualCue}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* 4. CTA and Outro */}
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-500/5 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500 text-slate-950 font-black text-[10px] uppercase">
                      Outro & CTA
                    </span>
                    <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
                      কনভার্টিং কল-টু-অ্যাকশন (High-Converting CTA)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(generatedContent.script.ctaAndOutro, 'script-outro')}
                    className="text-xs text-emerald-800 dark:text-emerald-400 hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    {copiedKey === 'script-outro' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>কপি সিটিএ</span>
                  </button>
                </div>
                <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                  {generatedContent.script.ctaAndOutro}
                </p>
                {generatedContent.script.outroVisualCue && (
                  <div className="mt-2 pt-2 border-t border-emerald-200 dark:border-emerald-500/20 text-[11px] text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5">
                    <CameraIcon className="w-3.5 h-3.5" />
                    <span className="font-bold">ভিজ্যুয়াল কিউ:</span>
                    <span>{generatedContent.script.outroVisualCue}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Section 3: 3 Thumbnail Concepts */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E131F] p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-pink-500/15 flex items-center justify-center text-pink-600 dark:text-pink-400">
                <Palette className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 dark:text-white">
                  ৩টি হাই-কনট্রাস্ট থাম্বনেইল কনসেপ্ট (Thumbnail Concepts)
                </h4>
                <p className="text-[11px] text-slate-500">
                  দর্শকের দৃষ্টি আকর্ষণ করার জন্য তৈরি ভিজ্যুয়াল লেআউট, টেক্সট ওভারলে এবং কালার প্যালেট
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {generatedContent.thumbnailIdeas.map((th, idx) => (
                <div
                  key={`th-${idx}`}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4 flex flex-col justify-between space-y-4 hover:border-pink-500/40 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-md bg-pink-500/15 text-pink-700 dark:text-pink-300 font-black text-[10px] uppercase border border-pink-500/20">
                        {th.conceptTitle}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            `Concept: ${th.conceptTitle}\nText Overlay: "${th.textOverlay}"\nColors: ${th.colorPalette}\nVisual Description: ${th.visualDescription}`,
                            `th-${idx}`
                          )
                        }
                        className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                        title="কনসেপ্ট কপি করুন"
                      >
                        {copiedKey === `th-${idx}` ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {/* Simulated Thumbnail Badge Preview */}
                    <div className="rounded-lg bg-slate-900 text-white p-3 text-center border border-slate-800 shadow-inner">
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                        টেক্সট ওভারলে (Text Overlay)
                      </span>
                      <p className="text-base sm:text-lg font-black tracking-tight text-amber-400 drop-shadow-md">
                        {th.textOverlay}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        <span className="font-bold text-slate-900 dark:text-white">ভিজ্যুয়াল সিন: </span>
                        {th.visualDescription}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 block mb-1 uppercase">
                      কালার প্যালেট
                    </span>
                    <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                      <span className="w-2.5 h-2.5 rounded-full bg-linear-to-r from-amber-400 to-rose-500" />
                      <span>{th.colorPalette}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Ready-to-Paste SEO Description */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E131F] p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">
                    ইউটিউব এসইও ডেসক্রিপশন (Ready-to-Paste SEO Description)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    কিওয়ার্ড ডেনসিটি, টাইমস্ট্যাম্প ও হ্যাশট্যাগ সহ সম্পূর্ণ তৈরি ডেসক্রিপশন
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(generatedContent.seoDescription, 'desc')}
                className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
              >
                {copiedKey === 'desc' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span>কপি হয়েছে</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>ডেসক্রিপশন কপি</span>
                  </>
                )}
              </button>
            </div>

            <div className="relative">
              <pre className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-sans whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto">
                {generatedContent.seoDescription}
              </pre>
            </div>
          </div>

          {/* Section 5: 15 High-Ranking SEO Tags */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E131F] p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/15 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
                  <Tag className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">
                    ১৫টি হাই-র‍্যাংকিং এসইও ট্যাগ (15 SEO Tags)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    ইউটিউব স্টুডিওর ট্যাগ বক্সে এক ক্লিকে পেস্ট করার উপযোগী
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(generatedContent.tags, 'tags-comma')}
                  className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                >
                  {copiedKey === 'tags-comma' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-white" />
                      <span>কপি হয়েছে</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>ট্যাগ কপি (Comma)</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const hashtags = generatedContent.tagsList
                      .map((t) => `#${t.replace(/\s+/g, '')}`)
                      .join(' ');
                    handleCopy(hashtags, 'tags-hash');
                  }}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center gap-1 cursor-pointer active:scale-95"
                >
                  {copiedKey === 'tags-hash' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>কপি হয়েছে</span>
                    </>
                  ) : (
                    <span>#হ্যাশট্যাগ কপি</span>
                  )}
                </button>
              </div>
            </div>

            {/* Tags Pills */}
            <div className="flex items-center gap-2 flex-wrap">
              {generatedContent.tagsList.map((tagItem, idx) => (
                <span
                  key={`tag-pill-${idx}`}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5"
                >
                  <Tag className="w-3 h-3 text-cyan-500" />
                  <span>{tagItem}</span>
                </span>
              ))}
            </div>

            <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1">
              <span>ক্যারেক্টার সংখ্যা: {generatedContent.tags.length} / 500</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                ✓ ইউটিউব স্টুডিওর সর্বোচ্চ ৫০০ ক্যারেক্টারের মধ্যে অপ্টিমাইজড
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 5. Custom Gemini API Key Modal */}
      {isApiKeyModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E131F] p-6 shadow-2xl space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-purple-500/15 flex items-center justify-center text-purple-600 dark:text-purple-400">
                  <Key className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    BBT AI Secret Code দিন
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsApiKeyModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveApiKey} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  BBT AI Secret Code
                </label>
                <div className="relative">
                  <input
                    type={showKeyText ? 'text' : 'password'}
                    value={keyInput}
                    onChange={(e) => setKeyInput(e.target.value)}
                    placeholder="BBT AI Secret Code দিন"
                    className="w-full pl-3 pr-10 py-2.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKeyText(!showKeyText)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 cursor-pointer"
                  >
                    {showKeyText ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <p className="text-[11px] text-slate-500">
                  আপনার কী ব্রাউজারের লোকাল স্টোরেজে নিরাপদে সংরক্ষিত থাকবে।
                </p>
              </div>

              {keySaveSuccess && (
                <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>BBT AI Secret Code সফলভাবে সংরক্ষিত হয়েছে!</span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-2">
                
                  <button
                    type="button"
                    onClick={handleClearApiKey}
                    className="px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-200 dark:hover:bg-rose-950 transition-all cursor-pointer border border-slate-200 dark:border-slate-800"
                  >
                    Code মুছে ফেলুন
                  </button>
              

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsApiKeyModalOpen(false)}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold cursor-pointer shadow-xs active:scale-95"
                  >
                    সেভ করুন
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

function CameraIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
      <circle cx="12" cy="13" r="3" />
    </svg>
  );
}
