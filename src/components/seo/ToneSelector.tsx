'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Search,
  Flame,
  ChevronDown,
  Check,
  X,
  Sparkles,
  PenTool,
  ArrowRight,
} from 'lucide-react';
import {
  CREATOR_TONES,
  POPULAR_TONES,
  ALL_CREATOR_TONES,
  findCreatorTone,
  formatToneDisplay,
  stripLeadingEmoji,
  type CreatorToneItem,
} from '@/constants/creatorTones';
import type { CreatorTone } from '@/types';

interface ToneSelectorProps {
  value: CreatorTone;
  onChange: (value: CreatorTone) => void;
  className?: string;
  disabled?: boolean;
}

export const ToneSelector: React.FC<ToneSelectorProps> = ({
  value,
  onChange,
  className = '',
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);
  const [customInput, setCustomInput] = useState<string>('');

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const customInputRef = useRef<HTMLInputElement>(null);

  // Find currently selected tone metadata if it's in the catalog
  const currentTone = useMemo(() => findCreatorTone(value), [value]);

  // Handle clicking outside to close the dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setIsCustomMode(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isOpen]);

  // Focus search input on open
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    } else {
      setSearchQuery('');
      setIsCustomMode(false);
    }
  }, [isOpen]);

  // Focus custom input when toggled
  useEffect(() => {
    if (isCustomMode) {
      const timer = setTimeout(() => {
        customInputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isCustomMode]);

  // Filter tones in real-time
  const filteredTones = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return CREATOR_TONES.filter(
      (tone) =>
        tone.label.toLowerCase().includes(q) ||
        tone.bengaliLabel.toLowerCase().includes(q) ||
        tone.id.toLowerCase().includes(q) ||
        tone.description.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleSelect = (idOrName: string) => {
    onChange(idOrName);
    setIsOpen(false);
    setIsCustomMode(false);
    setSearchQuery('');
  };

  const handleApplyCustom = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = customInput.trim();
    if (!clean) return;
    onChange(clean);
    setCustomInput('');
    setIsCustomMode(false);
    setIsOpen(false);
  };

  const handleQuickSelectSearchQuery = () => {
    const clean = searchQuery.trim();
    if (!clean) return;
    onChange(clean);
    setIsOpen(false);
    setSearchQuery('');
  };



  return (
    <div ref={containerRef} className={`relative space-y-2 ${className}`}>
      {/* Combobox Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`w-full py-3 px-3.5 rounded-xl border transition-all flex items-center justify-between gap-2 text-left cursor-pointer select-none ${
          isOpen
            ? 'bg-amber-50/60 dark:bg-amber-950/30 border-amber-500 ring-2 ring-amber-500/20 text-amber-950 dark:text-amber-200'
            : 'bg-white hover:bg-slate-50 dark:bg-slate-900/90 dark:hover:bg-slate-800/80 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white shadow-xs'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-lg leading-none shrink-0">
            {currentTone ? currentTone.icon : '✍️'}
          </span>
          <div className="truncate">
            <span className="text-sm font-medium tracking-tight text-slate-900 dark:text-white">
              {currentTone ? formatToneDisplay(currentTone) : stripLeadingEmoji(value)}
            </span>
            {!currentTone && (
              <span className="ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300">
                কাস্টম
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 text-slate-400 dark:text-slate-500">
          <Flame className="w-3.5 h-3.5 text-amber-500" />
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-amber-600 dark:text-amber-400' : ''
            }`}
          />
        </div>
      </button>

  

      {/* Popover Dropdown Panel */}
      {isOpen && (
        <div
          role="listbox"
          className="absolute z-50 left-0 right-0 top-full mt-1.5 bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 rounded-2xl shadow-2xl ring-1 ring-black/5 dark:ring-white/10 overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[380px]"
        >
          {/* 1. Search Box Header */}
          <div className="p-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/90 sticky top-0 z-10 space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setIsOpen(false);
                  }
                }}
                placeholder="টোন বা স্টাইল খুঁজুন (যেমন: Storytelling, Roasting, Tech, Documentary)..."
                className="w-full pl-9 pr-8 py-2 rounded-xl text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 shadow-xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* If search query has text, show instant "Use as Custom" option */}
            {searchQuery.trim() && (
              <button
                type="button"
                onClick={handleQuickSelectSearchQuery}
                className="w-full px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/50 border border-amber-200 dark:border-amber-800/80 text-left text-xs font-bold text-amber-900 dark:text-amber-200 flex items-center justify-between gap-2 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-1.5 truncate">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span className="truncate">
                    কাস্টম টোন হিসেবে ব্যবহার করুন: &ldquo;{searchQuery.trim()}&rdquo;
                  </span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 text-amber-500" />
              </button>
            )}
          </div>

          {/* 2. Scrollable Tone List */}
          <div className="overflow-y-auto overscroll-contain flex-1 divide-y divide-slate-100 dark:divide-slate-800/50">
            {/* When Searching */}
            {searchQuery.trim() ? (
              filteredTones.length > 0 ? (
                <div className="p-1.5 space-y-0.5">
                  <div className="px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    খুঁজে পাওয়া টোন ও স্টাইল ({filteredTones.length})
                  </div>
                  {filteredTones.map((item) => (
                    <ToneRow
                      key={item.id}
                      tone={item}
                      isSelected={value === item.id}
                      onSelect={() => handleSelect(item.id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="p-6 text-center space-y-3">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    &ldquo;{searchQuery}&rdquo; তালিকায় পাওয়া যায়নি
                  </p>
                  <button
                    type="button"
                    onClick={handleQuickSelectSearchQuery}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md shadow-amber-500/20 transition-all cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>&ldquo;{searchQuery.trim()}&rdquo; কাস্টম টোন নির্বাচন করুন</span>
                  </button>
                </div>
              )
            ) : (
              /* When Not Searching: Pinned Popular + All Categorized Tones */
              <>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-0.5">
                    {POPULAR_TONES.map((item) => (
                      <ToneRow
                        key={`pop-${item.id}`}
                        tone={item}
                        isSelected={value === item.id}
                        onSelect={() => handleSelect(item.id)}
                      />
                    ))}
                  </div>
                

                {/* All Creator Tones & Niche Styles */}
                <div className="p-1.5 space-y-0.5">
                  <div className="px-2.5 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 text-purple-400" />
                    <span>সকল কনটেন্ট স্টাইল ও মেথডোলজি (All 30+ Styles)</span>
                  </div>
                  {ALL_CREATOR_TONES.map((item) => (
                    <ToneRow
                      key={`all-${item.id}`}
                      tone={item}
                      isSelected={value === item.id}
                      onSelect={() => handleSelect(item.id)}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* 3. Custom Tone Input Footer */}
          <div className="p-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/95 sticky bottom-0">
            {isCustomMode ? (
              <form onSubmit={handleApplyCustom} className="space-y-2">
                <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span>নিজের যেকোনো নির্দিষ্ট টোন বা ইনফ্লুয়েন্সার স্টাইল লিখুন:</span>
                  <button
                    type="button"
                    onClick={() => setIsCustomMode(false)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    ref={customInputRef}
                    type="text"
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    placeholder="যেমন: Like Dhruv Rathee documentary, Sarcastic Tech..."
                    className="flex-1 px-3 py-1.5 rounded-xl text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                  />
                  <button
                    type="submit"
                    disabled={!customInput.trim()}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-bold text-xs transition-all cursor-pointer"
                  >
                    প্রয়োগ করুন
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setIsCustomMode(true)}
                className="w-full py-2 px-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 hover:border-amber-400 dark:hover:border-amber-500 text-slate-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                
                <span>✍️ নিজের পছন্দমতো যেকোনো কাস্টম টোন বা স্টাইল লিখুন</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface ToneRowProps {
  tone: CreatorToneItem;
  isSelected: boolean;
  onSelect: () => void;
}

const ToneRow: React.FC<ToneRowProps> = ({ tone, isSelected, onSelect }) => {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full px-2.5 py-2 rounded-xl text-left text-xs transition-all flex items-start justify-between gap-2 cursor-pointer ${
        isSelected
          ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-950 dark:text-amber-200 font-medium border-l-4 border-amber-600 dark:border-amber-500'
          : 'hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-800 dark:text-slate-200'
      }`}
    >
      <div className="flex items-start gap-2 min-w-0">
        <span className="text-base leading-none shrink-0 mt-0.5">{tone.icon}</span>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-medium text-sm text-slate-900 dark:text-white">
              {tone.label}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              ({tone.bengaliLabel})
            </span>
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5 font-normal">
            {tone.description}
          </p>
        </div>
      </div>

      {isSelected && (
        <Check className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
      )}
    </button>
  );
};
