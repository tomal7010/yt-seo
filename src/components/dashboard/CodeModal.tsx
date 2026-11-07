'use client';

import React from 'react';
import { Code2, X, Sparkles, Check, Copy } from 'lucide-react';

interface CodeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CodeModal: React.FC<CodeModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = React.useState<boolean>(false);

  if (!isOpen) return null;

  const pythonSnippet = `import math
from datetime import datetime

def calculate_yt_metrics(views: int, published_at_iso: str, channel_avg_views: int):
    # 1. Calculate Views Per Hour (VPH)
    published_time = datetime.fromisoformat(published_at_iso.replace('Z', '+00:00'))
    hours_since = max(1.0, (datetime.now(published_time.tzinfo) - published_time).total_seconds() / 3600.0)
    vph = math.ceil(views / hours_since)

    # 2. Calculate Outlier Multiplier Score
    outlier_score = round(views / max(1, channel_avg_views), 1)

    return {
        "vph": vph,
        "outlier_score": outlier_score,
        "is_viral_breakout": outlier_score >= 5.0 and vph >= 1000
    }`;

  const handleCopy = () => {
    navigator.clipboard.writeText(pythonSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100 transition-colors duration-250"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>BBT Outlier & VPH Algorithm Code</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
                  Python Backend
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                ভিডিওর ভাইরাল হওয়ার স্পিড ও আউটলায়ার স্কোর গণনার আসল ফর্মুলা
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:text-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              <span>Production Algorithm Implementation</span>
            </span>
            <button
              onClick={handleCopy}
              className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center gap-1 cursor-pointer transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />
                  <span className="text-emerald-600 dark:text-emerald-400">কপি হয়েছে!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>কোড কপি করুন</span>
                </>
              )}
            </button>
          </div>

          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800/90 text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed">
            <code>{pythonSnippet}</code>
          </pre>
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-200 dark:border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium cursor-pointer"
          >
            বন্ধ করুন (Close)
          </button>
        </div>
      </div>
    </div>
  );
};
