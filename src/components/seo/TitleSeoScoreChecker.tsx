'use client';

import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  TrendingUp,
  Smartphone,
  Monitor,
  Flame,
  ArrowRight,
} from 'lucide-react';

interface TitleSeoScoreCheckerProps {
  onApplyTitle?: (title: string) => void;
}

export const TitleSeoScoreChecker: React.FC<TitleSeoScoreCheckerProps> = () => {
  const [titleInput, setTitleInput] = useState('');
  const [targetKeyword, setTargetKeyword] = useState('');
  const [copiedTitleIndex, setCopiedTitleIndex] = useState<number | null>(null);

  // Analyze Title SEO Metrics
  const analysis = useMemo(() => {
    const title = titleInput.trim();
    const length = title.length;
    const words = title.split(/\s+/).filter(Boolean);
    const wordCount = words.length;

    // 1. Length Check (50-70 chars is optimal)
    let lengthScore = 20;
    let lengthStatus: 'good' | 'warning' | 'bad' = 'good';
    let lengthMsg = 'Ideal title length (50–70 characters). The full title will be visible on mobile.';

    if (length === 0) {
      lengthScore = 0;
      lengthStatus = 'bad';
      lengthMsg = 'Enter an engaging video title to analyze.';
    } else if (length < 35) {
      lengthScore = 10;
      lengthStatus = 'warning';
      lengthMsg = 'Title is a bit short (under 35 characters). Consider adding more context or keywords.';
    } else if (length > 70) {
      lengthScore = 12;
      lengthStatus = 'warning';
      lengthMsg = 'Title exceeds 70 characters. It may get truncated in the YouTube mobile app.';
    }

    // 2. Power Words & Emotional Triggers Check
    const powerWordsRegex =
      /সেরা|সহজ|গোপন|১০০%|২০২৬|2026|masterclass|secret|viral|top|best|easy|fast|guide|full|trick|🔥|shocking|free/i;
    const hasPowerWord = powerWordsRegex.test(title);
    const powerScore = hasPowerWord ? 20 : 6;

    // 3. Numbers & Brackets Check
    const hasNumber = /\d+|[০-৯]+/.test(title);
    const hasBrackets = /[()[\]{}]|\|/i.test(title);
    const formattingScore = (hasNumber ? 10 : 0) + (hasBrackets ? 10 : 0);

    // 4. Keyword Placement Check
    const kw = targetKeyword.trim().toLowerCase();
    let keywordScore = 20;
    let keywordMsg = 'Target keyword is included in the title.';

    if (kw) {
      const titleLower = title.toLowerCase();
      const first40 = titleLower.slice(0, 40);
      if (first40.includes(kw)) {
        keywordScore = 25;
        keywordMsg = 'Great! Your target keyword appears within the first 40 characters of the title.';
      } else if (titleLower.includes(kw)) {
        keywordScore = 18;
        keywordMsg = 'Keyword is present, but placing it closer to the start improves CTR and search visibility.';
      } else {
        keywordScore = 5;
        keywordMsg = 'Target keyword was not found in the title. Consider adding it naturally.';
      }
    } else {
      keywordScore = 15;
      keywordMsg = 'Add a target keyword for a more accurate SEO score.';
    }

    // 5. Overall Score Calculation (0 - 100)
    const rawTotal = lengthScore + powerScore + formattingScore + keywordScore + 15;
    const totalScore = Math.min(100, Math.max(10, rawTotal));

    // Suggestions / Optimization Tips
    const tips: string[] = [];
    if (!hasPowerWord) {
      tips.push('Add a power word (e.g., "Best", "Secret", "Easy", "Masterclass", "Free").');
    }
    if (!hasNumber) {
      tips.push('Include a number or year (e.g., "2026", "Top 5", "In 10 Minutes").');
    }
    if (!hasBrackets) {
      tips.push('Use brackets or dividers for scannability (e.g., [Full Guide], | Step by Step).');
    }
    if (length > 70) {
      tips.push('Shorten the title to 50–65 characters so it does not get cut off on mobile.');
    }
    if (tips.length === 0) {
      tips.push('Your title is well-optimized and ready for high click-through rates!');
    }

    // Generate 4 optimized alternative titles
    const baseTopic = kw || (words.slice(0, 3).join(' ') || 'AI Tutorial');
    const optimizedSuggestions = [
      `${title.split('|')[0].trim()} | Complete Masterclass 2026`,
      `Learn ${baseTopic} in Just 10 Minutes [Step-by-Step Full Guide]`,
      `Why ${baseTopic} Is Going Viral Right Now (Hidden Secrets 🔥)`,
      `Top 5 Proven ${baseTopic} Strategies for 2026 [100% Tested]`,
    ];

    return {
      totalScore,
      length,
      wordCount,
      lengthStatus,
      lengthMsg,
      hasPowerWord,
      hasNumber,
      hasBrackets,
      keywordMsg,
      tips,
      optimizedSuggestions,
    };
  }, [titleInput, targetKeyword]);

  const handleCopySuggestion = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedTitleIndex(index);
    setTimeout(() => setCopiedTitleIndex(null), 2000);
  };

  const getScoreTheme = (score: number) => {
    if (score >= 85) {
      return {
        bg: 'bg-emerald-600 dark:bg-emerald-500',
        text: 'text-emerald-800 dark:text-emerald-300',
        badge: 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-300',
        label: 'Excellent Title (High CTR & Search Ready)',
      };
    }
    if (score >= 70) {
      return {
        bg: 'bg-cyan-600 dark:bg-cyan-500',
        text: 'text-cyan-800 dark:text-cyan-300',
        badge: 'bg-cyan-50 text-cyan-800 border-cyan-300 dark:bg-cyan-500/15 dark:border-cyan-500/30 dark:text-cyan-300',
        label: 'Good Title',
      };
    }
    return {
      bg: 'bg-amber-600 dark:bg-amber-500',
      text: 'text-amber-800 dark:text-amber-300',
      badge: 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-500/15 dark:border-amber-500/30 dark:text-amber-300',
      label: 'Needs Improvement',
    };
  };

  const scoreTheme = getScoreTheme(analysis.totalScore);

  return (
    <div className="space-y-6">
      {/* 1. Input Box */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-linear-to-br from-amber-500/20 via-orange-500/20 to-rose-500/20 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0 shadow-sm">
            <Flame className="w-5 h-5 fill-amber-500" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <span>YouTube Video Title &amp; SEO Score Checker</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                CTR Predictor
              </span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Test your video title for instant CTR score, length audit, and optimization tips
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          <div className="md:col-span-2 space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Video Title:
            </label>
            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              placeholder="Enter your YouTube video title..."
              className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs sm:text-sm focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all font-sans"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Target Keyword (Optional):
            </label>
            <input
              type="text"
              value={targetKeyword}
              onChange={(e) => setTargetKeyword(e.target.value)}
              placeholder="e.g., Video Editing"
              className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs sm:text-sm focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all font-sans"
            />
          </div>
        </div>
      </div>

      {/* 2. SEO Score Card & Live Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Overall Score Dial */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xl flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                Overall SEO &amp; CTR Score
              </span>
              <Sparkles className="w-4 h-4 text-cyan-500" />
            </div>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-5xl sm:text-6xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
                {analysis.totalScore}
              </span>
              <span className="text-sm font-bold text-slate-600 dark:text-slate-400">/ 100</span>
            </div>

            <div className={`mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border ${scoreTheme.badge}`}>
              <span>{scoreTheme.label}</span>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex justify-between font-mono">
              <span>Characters:</span>
              <strong className="text-slate-900 dark:text-white">{analysis.length}</strong>
            </div>
            <div className="flex justify-between font-mono">
              <span>Words:</span>
              <strong className="text-slate-900 dark:text-white">{analysis.wordCount}</strong>
            </div>
          </div>
        </div>

        {/* Diagnostic Checkpoints */}
        <div className="lg:col-span-2 p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xl space-y-3.5">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
            Algorithm Audit Checkpoints
          </h4>

          {/* Checkpoint 1: Length */}
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 flex items-start gap-3">
            {analysis.lengthStatus === 'good' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            )}
            <div className="text-xs">
              <strong className="text-slate-900 dark:text-slate-200 font-semibold block">
                Title Length ({analysis.length} characters)
              </strong>
              <p className="text-slate-600 dark:text-slate-400 mt-0.5">{analysis.lengthMsg}</p>
            </div>
          </div>

          {/* Checkpoint 2: Keyword */}
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 flex items-start gap-3">
            <CheckCircle2 className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
            <div className="text-xs">
              <strong className="text-slate-900 dark:text-slate-200 font-semibold block">
                Keyword Placement
              </strong>
              <p className="text-slate-600 dark:text-slate-400 mt-0.5">{analysis.keywordMsg}</p>
            </div>
          </div>

          {/* Checkpoint 3: Power Words & Modifiers */}
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 flex items-start gap-3">
            {analysis.hasPowerWord && analysis.hasNumber ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            )}
            <div className="text-xs">
              <strong className="text-slate-900 dark:text-slate-200 font-semibold block">
                Emotional Hooks &amp; Power Words
              </strong>
              <p className="text-slate-600 dark:text-slate-400 mt-0.5">
                {analysis.hasPowerWord ? '✓ Power word detected. ' : 'No power word detected. '}
                {analysis.hasNumber ? '✓ Number or year detected.' : 'Adding a number or year boosts click rate.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Actionable Tips & Suggested Optimized Titles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tips Box */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xl space-y-3">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyan-500" />
            <span>Optimization Tips</span>
          </h4>

          <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
            {analysis.tips.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800/60">
                <span className="w-5 h-5 rounded-lg bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 font-bold flex items-center justify-center shrink-0 text-[11px]">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* AI Suggested Titles */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xl space-y-3">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Suggested High-CTR Title Ideas (1-Click Copy)</span>
          </h4>

          <div className="space-y-2 pt-1">
            {analysis.optimizedSuggestions.map((sug, idx) => (
              <div
                key={idx}
                className="p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-950/70 dark:hover:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 transition-colors group"
              >
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-200 leading-snug flex-1">
                  {sug}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => handleCopySuggestion(sug, idx)}
                    className="p-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer border border-slate-200 dark:border-slate-700 shadow-2xs"
                    title="Copy title"
                  >
                    {copiedTitleIndex === idx ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500 stroke-3" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <button
                    onClick={() => setTitleInput(sug)}
                    className="p-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500 text-cyan-700 hover:text-slate-950 dark:text-cyan-400 dark:hover:text-slate-950 transition-colors cursor-pointer text-xs font-bold"
                    title="Use as title"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Live Search Preview on YouTube Mobile & Desktop */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Monitor className="w-4 h-4 text-cyan-500" />
            <span>YouTube Search Card Preview</span>
          </h4>
          <span className="text-[11px] text-slate-600 dark:text-slate-400 font-medium flex items-center gap-1">
            <Smartphone className="w-3.5 h-3.5" />
            Mobile &amp; Desktop Simulation
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 max-w-2xl">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="w-full sm:w-44 h-24 rounded-xl bg-slate-300 dark:bg-slate-800 shrink-0 flex items-center justify-center text-xs text-slate-700 dark:text-slate-400 font-mono">
              [Thumbnail 16:9]
            </div>
            <div className="space-y-1.5 flex-1 min-w-0">
              <h5 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug line-clamp-2">
                {titleInput || 'Enter a video title above to see the YouTube search preview'}
              </h5>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 font-medium flex items-center gap-2">
                <span>Your Channel Name</span>
                <span>•</span>
                <span>124K views</span>
                <span>•</span>
                <span>2 days ago</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
