'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Search,
  Globe,
  ChevronDown,
  Check,
  X,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import {
  WORLD_LANGUAGES,
  POPULAR_LANGUAGES,
  ALL_WORLD_LANGUAGES,
  findLanguage,
  formatLanguageDisplay,
  stripLeadingFlag,
  type WorldLanguage,
} from '@/constants/languages';
import type { OutputLanguage } from '@/types';

interface LanguageSelectorProps {
  value: OutputLanguage;
  onChange: (value: OutputLanguage) => void;
  className?: string;
  disabled?: boolean;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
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

  // Find currently selected language metadata if it's in the catalog
  const currentLang = useMemo(() => findLanguage(value), [value]);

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

  // Filter languages in real-time
  const filteredLanguages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return WORLD_LANGUAGES.filter(
      (lang) =>
        lang.englishName.toLowerCase().includes(q) ||
        lang.name.toLowerCase().includes(q) ||
        lang.code.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleSelect = (codeOrName: string) => {
    onChange(codeOrName);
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
            ? 'bg-purple-50/60 dark:bg-purple-950/30 border-purple-500 ring-2 ring-purple-500/20 text-purple-950 dark:text-purple-200'
            : 'bg-white hover:bg-slate-50 dark:bg-slate-900/90 dark:hover:bg-slate-800/80 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white shadow-xs'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-lg leading-none shrink-0">
            {currentLang ? currentLang.flag : '🌐'}
          </span>
          <div className="truncate">
            <span className="text-sm font-medium tracking-tight text-slate-900 dark:text-white">
              {currentLang ? formatLanguageDisplay(currentLang) : stripLeadingFlag(value)}
            </span>
            {!currentLang && (
              <span className="ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-medium bg-purple-100 text-purple-700 dark:bg-purple-900/60 dark:text-purple-300">
                Custom
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 text-slate-400 dark:text-slate-500">
          <Globe className="w-3.5 h-3.5" />
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-purple-600 dark:text-purple-400' : ''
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
                placeholder="Search language (e.g., Arabic, Spanish, Hindi, Bengali...)"
                className="w-full pl-9 pr-8 py-2 rounded-xl text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-medium focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 shadow-xs"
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
                className="w-full px-3 py-2 rounded-xl bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-100 dark:hover:bg-purple-900/50 border border-purple-200 dark:border-purple-800/80 text-left text-xs font-bold text-purple-800 dark:text-purple-300 flex items-center justify-between gap-2 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-1.5 truncate">
                  <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                  <span className="truncate">
                    Use as custom language: &ldquo;{searchQuery.trim()}&rdquo;
                  </span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 text-purple-500" />
              </button>
            )}
          </div>

          {/* 2. Scrollable Language List */}
          <div className="overflow-y-auto overscroll-contain flex-1 divide-y divide-slate-100 dark:divide-slate-800/50">
            {/* When Searching */}
            {searchQuery.trim() ? (
              filteredLanguages.length > 0 ? (
                <div className="p-1.5 space-y-0.5">
                  <div className="px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Matching Languages ({filteredLanguages.length})
                  </div>
                  {filteredLanguages.map((lang) => (
                    <LanguageRow
                      key={lang.code}
                      lang={lang}
                      isSelected={value === lang.code}
                      onSelect={() => handleSelect(lang.code)}
                    />
                  ))}
                </div>
              ) : (
                <div className="p-6 text-center space-y-3">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    &ldquo;{searchQuery}&rdquo; not found in the list
                  </p>
                  <button
                    type="button"
                    onClick={handleQuickSelectSearchQuery}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-md shadow-purple-500/20 transition-all cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Select &ldquo;{searchQuery.trim()}&rdquo; as custom language</span>
                  </button>
                </div>
              )
            ) : (
              /* When Not Searching: Pinned Popular + All Alphabetical */
              <>
                {/* Popular Languages Section */}
                
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-0.5">
                    {POPULAR_LANGUAGES.map((lang) => (
                      <LanguageRow
                        key={`pop-${lang.code}`}
                        lang={lang}
                        isSelected={value === lang.code}
                        onSelect={() => handleSelect(lang.code)}
                      />
                    ))}
                  </div>
                

                {/* All World Languages Section */}
                <div className="p-1.5 space-y-0.5">
                  <div className="px-2.5 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                    <Globe className="w-3 h-3" />
                    <span>All 100+ World Languages (A to Z)</span>
                  </div>
                  {ALL_WORLD_LANGUAGES.map((lang) => (
                    <LanguageRow
                      key={`all-${lang.code}`}
                      lang={lang}
                      isSelected={value === lang.code}
                      onSelect={() => handleSelect(lang.code)}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* 3. Custom Language Input Footer */}
          <div className="p-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/95 sticky bottom-0">
            {isCustomMode ? (
              <form onSubmit={handleApplyCustom} className="space-y-2">
                <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span>Enter any regional dialect or custom language:</span>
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
                    placeholder="e.g., Sylheti, Chittagonian, Latin, Bhojpuri..."
                    className="flex-1 px-3 py-1.5 rounded-xl text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
                  />
                  <button
                    type="submit"
                    disabled={!customInput.trim()}
                    className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold text-xs transition-all cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setIsCustomMode(true)}
                className="w-full py-2 px-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 hover:border-purple-400 dark:hover:border-purple-500 text-slate-600 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                
                <span>✍️ Enter any custom language</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface LanguageRowProps {
  lang: WorldLanguage;
  isSelected: boolean;
  onSelect: () => void;
}

const LanguageRow: React.FC<LanguageRowProps> = ({
  lang,
  isSelected,
  onSelect,
}) => {
  return (
    <button
      type="button"
      onClick={onSelect}
      translate="no"
      className={`notranslate w-full px-2.5 py-2 rounded-xl text-left text-xs transition-all flex items-center justify-between gap-2 cursor-pointer ${
        isSelected
          ? 'bg-purple-100 dark:bg-purple-950/60 text-purple-950 dark:text-purple-200 font-medium border-l-4 border-purple-600 dark:border-purple-500'
          : 'hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-800 dark:text-slate-200'
      }`}
    >
      <div className="flex items-center gap-2 truncate">
        <span className="text-base leading-none shrink-0">{lang.flag}</span>
        <span className="font-medium text-sm text-slate-900 dark:text-white truncate">
          {lang.name}
        </span>
        {lang.name.toLowerCase() !== lang.englishName.toLowerCase() && (
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate">
            ({lang.englishName})
          </span>
        )}
      </div>

      {isSelected && (
        <Check className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
      )}
    </button>
  );
};
