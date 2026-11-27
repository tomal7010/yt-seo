'use client';

import React, { useState } from 'react';
import {
  Tag,
  Copy,
  Check,
  Sparkles,
  Hash,
  Video,
  ExternalLink,
  Lock,
  AlertCircle,
  MessageCircle,
  Send,
} from 'lucide-react';
import { useAppSelector } from '@/store/hooks';

interface ViralTagGeneratorProps {
  onNavigateToDashboard?: (keyword: string) => void;
  whatsappUrl?: string;
  telegramUrl?: string;
}

export const ViralTagGenerator: React.FC<ViralTagGeneratorProps> = ({
  onNavigateToDashboard,
  whatsappUrl = '',
  telegramUrl = '',
}) => {
  const { user, allowedApis } = useAppSelector((state) => state.auth);
  const isAllowed =
    allowedApis.length === 0 ||
    allowedApis.includes('YOUTUBE_DATA_V3') ||
    Boolean(user?.allowedApis?.includes('YOUTUBE_DATA_V3'));

  const [topicInput, setTopicInput] = useState('');
  const [include2026, setInclude2026] = useState(true);
  const [includeBangla, setIncludeBangla] = useState(true);
  const [includeIntent, setIncludeIntent] = useState(true);
  const [generatedTags, setGeneratedTags] = useState<string[]>(() =>
    generateTagsForTopic('', true, true, true)
  );
  const [copiedType, setCopiedType] = useState<'comma' | 'hashtag' | null>(null);
  const [copiedSingleTag, setCopiedSingleTag] = useState<string | null>(null);

  function generateTagsForTopic(
    topic: string,
    use2026: boolean,
    useBangla: boolean,
    useIntent: boolean
  ): string[] {
    const raw = topic.trim();
    if (!raw) return [];

    const isBanglaText = /[\u0980-\u09FF]/i.test(raw);
    const tagsSet = new Set<string>();

    // 1. Exact & Year Variants
    tagsSet.add(raw);
    if (use2026) {
      tagsSet.add(`${raw} 2026`);
      if (useBangla || isBanglaText) tagsSet.add(`${raw} ২০২৬`);
    }

    // 2. Intent Modifiers
    if (useIntent) {
      tagsSet.add(`${raw} Tutorial`);
      tagsSet.add(`${raw} Guide`);
      tagsSet.add(`${raw} Tips and Tricks`);
      tagsSet.add(`How to ${raw}`);
      tagsSet.add(`Best ${raw}`);
      tagsSet.add(`${raw} Step by Step`);
      tagsSet.add(`${raw} for Beginners`);
    }

    // 3. Language & Regional Modifiers
    if (useBangla || isBanglaText) {
      tagsSet.add(`${raw} Bangla`);
      tagsSet.add(`${raw} বাংলা টিউটোরিয়াল`);
      tagsSet.add(`${raw} সহজ নিয়ম`);
      tagsSet.add(`${raw} ইনকাম ট্রিকস`);
      tagsSet.add(`${raw} বাংলাদেশ`);
      tagsSet.add(`Bangla ${raw}`);
    }

    // 4. Algorithm & SEO Catchers
    tagsSet.add(`${raw} Viral`);
    tagsSet.add(`${raw} Course`);
    tagsSet.add(`YouTube SEO ${raw}`);
    tagsSet.add('YouTube Trending');
    tagsSet.add('Viral Video 2026');

    return Array.from(tagsSet).slice(0, 22);
  }

  const handleGenerate = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!topicInput.trim()) return;
    const tags = generateTagsForTopic(topicInput, include2026, includeBangla, includeIntent);
    setGeneratedTags(tags);
  };

  const formattedCommaTags = generatedTags.join(', ');
  const characterCount = formattedCommaTags.length;
  const isOverLimit = characterCount > 500;

  const handleCopyComma = () => {
    navigator.clipboard.writeText(formattedCommaTags);
    setCopiedType('comma');
    setTimeout(() => setCopiedType(null), 2200);
  };

  const handleCopyHashtags = () => {
    const hashtags = generatedTags.map((t) => {
      const clean = t.replace(/\s+/g, '');
      return clean.startsWith('#') ? clean : `#${clean}`;
    });
    navigator.clipboard.writeText(hashtags.join(' '));
    setCopiedType('hashtag');
    setTimeout(() => setCopiedType(null), 2200);
  };

  const handleCopySingle = (tag: string) => {
    navigator.clipboard.writeText(tag);
    setCopiedSingleTag(tag);
    setTimeout(() => setCopiedSingleTag(null), 1800);
  };

  if (!isAllowed) {
    return (
      <div className="rounded-3xl border border-amber-500/30 bg-white dark:bg-[#0E131F] p-8 sm:p-12 text-center shadow-xl space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 mx-auto">
          <Lock className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>🔒 অ্যাক্সেস সীমাবদ্ধ (Access Restricted)</span>
          </div>
          <h3 className="text-lg font-black text-slate-900 dark:text-white">
            এই প্রিমিয়াম ফিচারটি আপনার অ্যাকাউন্টে সক্রিয় নেই
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            এই টুলটি ব্যবহার করার জন্য অনুমোদিত অ্যাক্সেস প্রয়োজন। ফিচারটি চালু করতে অনুগ্রহ করে এডমিনের সাথে যোগাযোগ করুন।
          </p>
        </div>

        {/* Dynamic Admin Contact Buttons */}
        {(whatsappUrl || telegramUrl) && (
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-emerald-600/25 transition-all hover:scale-102 active:scale-98 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp এ যোগাযোগ</span>
              </a>
            )}
            {telegramUrl && (
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-linear-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-sky-600/25 transition-all hover:scale-102 active:scale-98 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Telegram এ যোগাযোগ</span>
              </a>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Header Card & Input Form */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-linear-to-br from-cyan-500/20 via-blue-500/20 to-indigo-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-600 dark:text-cyan-400 shrink-0 shadow-sm">
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                <span>ইউটিউব ভাইরাল ট্যাগ জেনারেটর</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 border border-cyan-500/30">
                  Tag Suite
                </span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                যেকোনো ভিডিও টপিকের জন্য ইউটিউব অ্যালগরিদম ফ্রেন্ডলি হাই-র‍্যাঙ্কিং ট্যাগ তৈরি করুন
              </p>
            </div>
          </div>
        </div>

        {/* Input & Generator Controls */}
        <form onSubmit={handleGenerate} className="space-y-3 pt-1">
          <div className="flex flex-col sm:flex-row gap-2.5 items-stretch">
            <div className="relative flex-1">
              <Tag className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-500" />
              <input
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                placeholder="আপনার ভিডিওর বিষয়বস্তু লিখুন (যেমন:Video Editing, Bangla Natok, রান্নার রেসিপি)..."
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs sm:text-sm focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all font-sans"
              />
            </div>

            <button
              type="submit"
              disabled={!topicInput.trim()}
              className="w-full sm:w-auto min-h-[44px] px-6 py-3 rounded-2xl bg-linear-to-r from-cyan-500 via-blue-500 to-indigo-600 hover:brightness-110 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-cyan-500/20 cursor-pointer disabled:opacity-50 shrink-0"
            >
              <Sparkles className="w-4 h-4 text-slate-950" />
              <span>ট্যাগ তৈরি করুন</span>
            </button>
          </div>

          {/* Options Checkboxes */}
          <div className="flex items-center gap-3 sm:gap-4 flex-wrap pt-1 text-xs text-slate-700 dark:text-slate-300">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={include2026}
                onChange={(e) => setInclude2026(e.target.checked)}
                className="w-4 h-4 rounded text-cyan-600 focus:ring-cyan-500 cursor-pointer"
              />
              <span className="font-semibold">২০২৬ / 2026 ট্যাগ যোগ করুন</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeBangla}
                onChange={(e) => setIncludeBangla(e.target.checked)}
                className="w-4 h-4 rounded text-cyan-600 focus:ring-cyan-500 cursor-pointer"
              />
              <span className="font-semibold">বাংলা ট্যাগ ও কিওয়ার্ড</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeIntent}
                onChange={(e) => setIncludeIntent(e.target.checked)}
                className="w-4 h-4 rounded text-cyan-600 focus:ring-cyan-500 cursor-pointer"
              />
              <span className="font-semibold">সার্চ ইন্টেন্ট (Tutorial, Guide, Tips)</span>
            </label>
          </div>
        </form>
      </div>

      {/* 2. Output Box & Character Count Indicator */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
        {/* Actions Bar & Character Length Tracker */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <span>মোট প্রস্তুত ট্যাগ:</span>
              <strong className="text-cyan-600 dark:text-cyan-400 font-mono text-sm">
                {generatedTags.length} টি
              </strong>
            </span>

            {/* YouTube 500 Character Tag Limit Tracker */}
            <div
              className={`px-2.5 py-1 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 border ${
                isOverLimit
                  ? 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/30'
                  : characterCount > 450
                  ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30'
              }`}
              title="ইউটিউব স্টুডিওতে সর্বোচ্চ ৫০০ ক্যারেক্টার ট্যাগ দেওয়া যায়"
            >
              <span>{characterCount} / 500 ক্যারেক্টার</span>
              {isOverLimit && <span className="text-[10px] font-sans">(লিমিট অতিক্রম)</span>}
            </div>
          </div>

          {/* 1-Click Copy Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleCopyComma}
              className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-4 py-2.5 sm:py-2 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-cyan-500/20 cursor-pointer text-center"
            >
              {copiedType === 'comma' ? (
                <>
                  <Check className="w-3.5 h-3.5 stroke-3 text-slate-950" />
                  <span>কমা দিয়ে সব ট্যাগ কপি হয়েছে!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-950" />
                  <span>কমা দিয়ে সব ট্যাগ কপি (Studio Ready)</span>
                </>
              )}
            </button>

            <button
              onClick={handleCopyHashtags}
              className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-4 py-2.5 sm:py-2 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-cyan-500/20 cursor-pointer text-center"
            >
              {copiedType === 'hashtag' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500 stroke-3" />
                  <span>হ্যাশট্যাগ কপি হয়েছে!</span>
                </>
              ) : (
                <>
                  <Hash className="w-3.5 h-3.5 text-slate-950" />
                  <span>হ্যাশট্যাগ আকারে</span>
                </>
              )}
            </button>

            {onNavigateToDashboard && (
              <button
                onClick={() => onNavigateToDashboard(topicInput)}
              className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-4 py-2.5 sm:py-2 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-cyan-500/20 cursor-pointer text-center"
               title="এই টপিকের ভাইরাল ভিডিও দেখুন"
              >
                <Video className="w-3.5 h-3.5 text-slate-950" />
                <span>ভিডিও ড্যাশবোর্ড</span>
                <ExternalLink className="w-3 h-3 text-slate-950" />
              </button>
            )}
          </div>
        </div>

        {/* Individual Interactive Tag Pills */}
        <div className="flex items-center gap-2 flex-wrap pt-2">
          {generatedTags.map((tag, idx) => (
            <button
              key={idx}
              onClick={() => handleCopySingle(tag)}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-200/90 shadow-2xs dark:bg-slate-950/80 dark:hover:bg-slate-800/90 dark:border-slate-800 dark:text-slate-200 hover:border-cyan-500/60 dark:hover:border-cyan-500/60 text-xs font-mono font-medium flex items-center gap-1.5 transition-all cursor-pointer group active:scale-98"
              title="কপি করতে ক্লিক করুন"
            >
              <span>{tag}</span>
              {copiedSingleTag === tag ? (
                <Check className="w-3 h-3 text-emerald-500 stroke-3" />
              ) : (
                <Copy className="w-2.5 h-2.5 opacity-60 group-hover:opacity-100 text-slate-600 dark:text-slate-400" />
              )}
            </button>
          ))}
        </div>

        {/* Tip Box */}
        <div className="p-3.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-xs text-cyan-900 dark:text-cyan-300 flex items-start gap-2.5 mt-2">
          <Sparkles className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>প্রো-টিপ:</strong> উপরে <strong>&ldquo;কমা দিয়ে সব ট্যাগ কপি&rdquo;</strong> বাটনে ক্লিক করে সরাসরি YouTube Studio-এর <em>Tags</em> বক্সে পেস্ট করুন। একই সাথে ৩–৫টি মূল হ্যাশট্যাগ ভিডিওর Description বক্সে রেখে দিলে ভিডিও অ্যালগরিদমে দ্রুত সাজেস্ট হয়।
          </p>
        </div>
      </div>
    </div>
  );
};
