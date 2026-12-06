'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Globe, Search, Check, ChevronDown, X } from 'lucide-react';
import { WORLD_LANGUAGES, findWorldLanguage } from '@/lib/worldLanguages';

const LANG_STORAGE_KEY = 'yt_seo_lang';
const LANG_CHANGE_EVENT = 'yt-seo-lang-change';
const GOOGLE_SCRIPT_ID = 'google-translate-script';

interface GoogleTranslateConstructor {
  new (
    options: { pageLanguage: string; autoDisplay?: boolean; includedLanguages?: string },
    elementId: string
  ): unknown;
}

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: {
      translate?: {
        TranslateElement?: GoogleTranslateConstructor;
      };
    };
    __ytSeoDomPatched?: boolean;
  }
}

function setGoogleTranslateCookie(langCode: string): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const hostname = window.location.hostname;
  const domainParts = hostname.split('.');
  const isLocalhostOrIp =
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    /^\d+\.\d+\.\d+\.\d+$/.test(hostname);

  if (langCode === 'en') {
    const expired = 'expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0; path=/';
    document.cookie = `googtrans=; ${expired}`;
    if (!isLocalhostOrIp && domainParts.length >= 2) {
      document.cookie = `googtrans=; ${expired}; domain=${hostname}`;
      document.cookie = `googtrans=; ${expired}; domain=.${hostname}`;
      const rootDomain = domainParts.slice(-2).join('.');
      document.cookie = `googtrans=; ${expired}; domain=.${rootDomain}`;
    }
    return;
  }

  const cookieValue = `/en/${langCode}`;
  document.cookie = `googtrans=${cookieValue}; path=/; SameSite=Lax`;
  if (!isLocalhostOrIp && domainParts.length >= 2) {
    document.cookie = `googtrans=${cookieValue}; path=/; domain=.${hostname}; SameSite=Lax`;
  }
}

function getStoredLanguage(): string {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    return saved && saved.trim() ? saved.trim() : 'en';
  } catch {
    return 'en';
  }
}

function saveStoredLanguage(code: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, code);
    window.dispatchEvent(new CustomEvent<string>(LANG_CHANGE_EVENT, { detail: code }));
  } catch {
    // Ignore storage errors
  }
}

function installReactDomTranslateGuard(): void {
  if (typeof window === 'undefined' || typeof Node !== 'function' || window.__ytSeoDomPatched) {
    return;
  }

  window.__ytSeoDomPatched = true;

  const originalRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(child: T): T {
    if (child.parentNode !== this) {
      return child;
    }
    return originalRemoveChild.apply(this, [child]) as T;
  };

  const originalInsertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(
    newNode: T,
    referenceNode: Node | null
  ): T {
    if (referenceNode && referenceNode.parentNode !== this) {
      if (referenceNode instanceof Node) {
        return newNode;
      }
    }
    return originalInsertBefore.apply(this, [newNode, referenceNode]) as T;
  };
}

function triggerGoogleCombo(code: string): boolean {
  if (typeof document === 'undefined') return false;
  const combo = document.querySelector<HTMLSelectElement>('.goog-te-combo');
  if (!combo) return false;

  const optionExists = Array.from(combo.options).some((opt) => opt.value === code);
  if (!optionExists && code !== 'en') {
    return false;
  }

  combo.value = code;
  combo.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
}

/**
 * Mounts once in RootLayout to initialize the silent Google Translate engine
 * and protect React 19 / Next.js DOM reconciliation from <font> wrapper mutations.
 */
export const GoogleTranslateInit: React.FC = () => {
  useEffect(() => {
    installReactDomTranslateGuard();

    const savedLang = getStoredLanguage();
    setGoogleTranslateCookie(savedLang);

    window.googleTranslateElementInit = () => {
      const TranslateElement = window.google?.translate?.TranslateElement;
      const container = document.getElementById('google_translate_element');
      if (!TranslateElement || !container || container.childElementCount > 0) {
        return;
      }

      new TranslateElement(
        {
          pageLanguage: 'en',
          autoDisplay: false,
        },
        'google_translate_element'
      );

      if (savedLang !== 'en') {
        setTimeout(() => {
          triggerGoogleCombo(savedLang);
        }, 250);
      }
    };

    if (window.google?.translate?.TranslateElement) {
      window.googleTranslateElementInit();
      return;
    }

    if (!document.getElementById(GOOGLE_SCRIPT_ID)) {
      const script = document.createElement('script');
      script.id = GOOGLE_SCRIPT_ID;
      script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  return <div id="google_translate_element" className="hidden" aria-hidden="true" />;
};

interface LanguageSwitcherProps {
  className?: string;
}

/**
 * Sleek searchable language switcher powered by the hidden Google Translate engine.
 */
export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ className = '' }) => {
  const [selectedCode, setSelectedCode] = useState<string>('en');
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isMounted, setIsMounted] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setIsMounted(true);
    setSelectedCode(getStoredLanguage());

    const handleSync = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      if (customEvent.detail) {
        setSelectedCode(customEvent.detail);
      } else {
        setSelectedCode(getStoredLanguage());
      }
    };

    window.addEventListener(LANG_CHANGE_EVENT, handleSync);
    return () => {
      window.removeEventListener(LANG_CHANGE_EVENT, handleSync);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setSearchQuery('');
      return;
    }

    const focusTimer = setTimeout(() => {
      searchInputRef.current?.focus();
    }, 40);

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const filteredLanguages = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return WORLD_LANGUAGES;
    return WORLD_LANGUAGES.filter(
      (lang) =>
        lang.name.toLowerCase().includes(query) ||
        lang.nativeName.toLowerCase().includes(query) ||
        lang.code.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const activeLanguage = useMemo(() => findWorldLanguage(selectedCode), [selectedCode]);

  const handleSelectLanguage = (code: string) => {
    const prevCode = selectedCode;
    setSelectedCode(code);
    saveStoredLanguage(code);
    setGoogleTranslateCookie(code);
    setIsOpen(false);

    if (code === 'en') {
      const isTranslatedDom =
        document.documentElement.classList.contains('translated-ltr') ||
        document.documentElement.classList.contains('translated-rtl') ||
        prevCode !== 'en';
      if (isTranslatedDom) {
        window.location.reload();
      }
      return;
    }

    if (triggerGoogleCombo(code)) {
      return;
    }

    // Retry briefly if Google Translate script is still finishing initialization
    let attempts = 0;
    const retryInterval = setInterval(() => {
      attempts += 1;
      if (triggerGoogleCombo(code)) {
        clearInterval(retryInterval);
      } else if (attempts >= 10) {
        clearInterval(retryInterval);
        window.location.reload();
      }
    }, 150);
  };

  const displayShortCode = (isMounted ? activeLanguage.code : 'en')
    .split('-')[0]
    .toUpperCase();

  return (
    <div
      ref={containerRef}
      translate="no"
      className={`relative notranslate ${className}`}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={`Change language (${activeLanguage.name})`}
        title={`Language: ${activeLanguage.name}`}
        className={`min-h-[38px] min-w-[38px] h-[38px] sm:h-10 px-2 sm:px-3 rounded-xl border transition-all cursor-pointer flex items-center justify-center gap-1 sm:gap-1.5 text-xs font-bold active:scale-95 shrink-0 ${
          isOpen
            ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-700 dark:text-cyan-300 ring-2 ring-cyan-500/20 shadow-sm'
            : 'bg-white/90 hover:bg-slate-100 text-slate-700 hover:text-slate-900 border-slate-200/80 shadow-xs dark:bg-slate-900/90 dark:hover:bg-slate-800 dark:text-slate-200 dark:hover:text-white dark:border-slate-800 dark:shadow-none'
        }`}
      >
        <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
        <span className="font-mono tracking-wide">{displayShortCode}</span>
        <ChevronDown
          className={`w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-500 dark:text-slate-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Select display language"
          className="fixed right-3 top-15 sm:absolute sm:right-0 sm:top-full sm:mt-2 w-72 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E131F] text-slate-900 dark:text-slate-100 shadow-2xl ring-1 ring-slate-900/5 dark:ring-white/10 overflow-hidden z-50"
        >
          {/* Search Bar */}
          <div className="p-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/80">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search language..."
                className="w-full pl-8 pr-7 py-2 rounded-xl text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/35 focus:border-cyan-500 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Languages List */}
          <div className="max-h-72 overflow-y-auto p-1.5 space-y-0.5 overscroll-contain">
            {filteredLanguages.length === 0 ? (
              <div className="py-6 px-3 text-center text-xs text-slate-500 dark:text-slate-400">
                No matching language found.
              </div>
            ) : (
              filteredLanguages.map((lang) => {
                const isActive = selectedCode.toLowerCase() === lang.code.toLowerCase();
                return (
                  <button
                    key={lang.code}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onClick={() => handleSelectLanguage(lang.code)}
                    className={`w-full px-3 py-2 rounded-xl text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-cyan-500/15 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-200 font-semibold'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800/70 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold truncate text-slate-900 dark:text-white">
                        {lang.nativeName}
                      </span>
                      {lang.nativeName.toLowerCase() !== lang.name.toLowerCase() && (
                        <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {lang.name}
                        </span>
                      )}
                    </div>

                    {isActive && (
                      <Check className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
