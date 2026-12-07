'use client';

import React, { Suspense, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Film,
  Search,
  Play,
  X,
  AlertCircle,
  Calendar,
  Tag,
  Globe,
  Clapperboard,
  ChevronDown,
  RotateCcw,
  LayoutDashboard,
  Share2,
  Check,
} from 'lucide-react';
import { useAppDispatch } from '@/store/hooks';
import { hydrateAuthThunk } from '@/store/slices/authSlice';
import { Navbar } from '@/components/layout/Navbar';
import { AdSlot } from '@/components/ads/AdSlot';
import { fetchActiveAds } from '@/services/adsApi';
import type { AdItem, MovieItem, MoviesApiResponse } from '@/types';
import Link from 'next/link';

type FilterSectionKey = 'category' | 'genre' | 'language' | 'year';

function splitTags(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function getMovieListField(
  arr: string[] | undefined,
  fallbackText: string | undefined
): string[] {
  if (Array.isArray(arr) && arr.length > 0) {
    return arr.map((item) => item.trim()).filter(Boolean);
  }
  if (fallbackText) {
    return splitTags(fallbackText);
  }
  return [];
}

function mergeUniqueLabels(existing: string[], incoming: string[], replace = false): string[] {
  const base = replace ? [] : existing;
  const seenLower = new Set(base.map((item) => item.toLowerCase()));
  const merged = [...base];

  incoming.forEach((item) => {
    const clean = item.trim();
    if (clean && !seenLower.has(clean.toLowerCase())) {
      seenLower.add(clean.toLowerCase());
      merged.push(clean);
    }
  });

  return merged;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

function MoviePageContent(): React.JSX.Element {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const sharedMovieId = searchParams.get('movie')?.trim() || '';

  const [movies, setMovies] = useState<MovieItem[]>([]);
  const [knownCategories, setKnownCategories] = useState<string[]>([]);
  const [knownGenres, setKnownGenres] = useState<string[]>([]);
  const [knownLanguages, setKnownLanguages] = useState<string[]>([]);
  const [knownYears, setKnownYears] = useState<string[]>([]);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedGenre, setSelectedGenre] = useState<string>('All');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('All');
  const [selectedYear, setSelectedYear] = useState<string>('All');

  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
  const [expandedSection, setExpandedSection] = useState<FilterSectionKey | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMovie, setSelectedMovie] = useState<MovieItem | null>(null);
  const [copiedMovieId, setCopiedMovieId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [brokenPosters, setBrokenPosters] = useState<Record<string, boolean>>({});
  const [ads, setAds] = useState<AdItem[]>([]);

  const filterContainerRef = useRef<HTMLDivElement>(null);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastHandledDeepLinkRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    void dispatch(hydrateAuthThunk());
  }, [dispatch]);

  useEffect(() => {
    const controller = new AbortController();
    void fetchActiveAds(controller.signal).then((items) => {
      if (!controller.signal.aborted) {
        setAds(items);
      }
    });
    return () => {
      controller.abort();
    };
  }, []);

  const syncMetadataOptions = useCallback((fetchedMovies: MovieItem[], replace = false) => {
    const incomingCategories = fetchedMovies.flatMap((movie) =>
      getMovieListField(movie.categories, movie.category)
    );
    const incomingGenres = fetchedMovies.flatMap((movie) =>
      getMovieListField(movie.genres, movie.genre)
    );
    const incomingLanguages = fetchedMovies.flatMap((movie) =>
      getMovieListField(movie.languages, movie.language)
    );
    const incomingYears = fetchedMovies
      .map((movie) => movie.releaseYear.trim())
      .filter(Boolean);

    setKnownCategories((prev) =>
      mergeUniqueLabels(prev, incomingCategories, replace).sort((a, b) => a.localeCompare(b))
    );
    setKnownGenres((prev) =>
      mergeUniqueLabels(prev, incomingGenres, replace).sort((a, b) => a.localeCompare(b))
    );
    setKnownLanguages((prev) =>
      mergeUniqueLabels(prev, incomingLanguages, replace).sort((a, b) => a.localeCompare(b))
    );
    setKnownYears((prev) =>
      mergeUniqueLabels(prev, incomingYears, replace).sort((a, b) =>
        b.localeCompare(a, undefined, { numeric: true })
      )
    );
  }, []);

  const fetchMovies = useCallback(
    async (query: string, signal?: AbortSignal) => {
      try {
        setIsLoading(true);
        setError(null);

        const trimmed = query.trim();
        const endpoint = trimmed
          ? `/api/movies?q=${encodeURIComponent(trimmed)}`
          : '/api/movies';

        const response = await fetch(endpoint, {
          method: 'GET',
          cache: 'no-store',
          signal,
        });

        const data = (await response.json()) as MoviesApiResponse;

        if (!response.ok) {
          throw new Error(data.error || 'Failed to load movies list.');
        }

        const fetchedMovies = Array.isArray(data.movies) ? data.movies : [];
        setMovies(fetchedMovies);
        syncMetadataOptions(fetchedMovies, !trimmed);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        const message =
          err instanceof Error ? err.message : 'Failed to load movies list.';
        setError(message);
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [syncMetadataOptions]
  );

  // Fetch movies on initial mount and whenever searchQuery changes (debounced)
  useEffect(() => {
    const controller = new AbortController();
    const delayMs = searchQuery.trim() ? 250 : 0;

    const timer = setTimeout(() => {
      void fetchMovies(searchQuery, controller.signal);
    }, delayMs);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, fetchMovies]);

  // Escape key & scroll lock for mobile Bottom-Sheet Filter Drawer
  useEffect(() => {
    if (!isFilterOpen) return;

    const handleOutsideClick = (event: MouseEvent | TouchEvent) => {
      if (
        filterContainerRef.current &&
        !filterContainerRef.current.contains(event.target as Node)
      ) {
        setIsFilterOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !selectedMovie) {
        setIsFilterOpen(false);
      }
    };

    const isMobileViewport = window.innerWidth < 640;
    const previousOverflow = document.body.style.overflow;
    if (isMobileViewport && !selectedMovie) {
      document.body.style.overflow = 'hidden';
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      if (isMobileViewport && !selectedMovie) {
        document.body.style.overflow = previousOverflow;
      }
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFilterOpen, selectedMovie]);

  const openMovieModal = useCallback(
    (movie: MovieItem) => {
      setSelectedMovie(movie);
      if (movie.id) {
        lastHandledDeepLinkRef.current = movie.id;
        router.replace(`/movie?movie=${encodeURIComponent(movie.id)}`, { scroll: false });
      }
    },
    [router]
  );

  const closeMovieModal = useCallback(() => {
    setSelectedMovie(null);
    if (searchParams.get('movie')) {
      router.replace('/movie', { scroll: false });
    }
  }, [router, searchParams]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  }, []);

  const handleShareMovie = useCallback(
    async (movie: MovieItem) => {
      if (typeof window === 'undefined' || !movie.id) return;

      const shareUrl = `${window.location.origin}/movie?movie=${encodeURIComponent(movie.id)}`;

      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        try {
          await navigator.share({
            title: movie.title,
            text: `Watch ${movie.title} on BBT SEO TOOL`,
            url: shareUrl,
          });
          return;
        } catch (err: unknown) {
          if (err instanceof Error && err.name === 'AbortError') {
            return;
          }
          // Fall through to clipboard fallback when Web Share cannot complete
        }
      }

      const copied = await copyTextToClipboard(shareUrl);
      if (copied) {
        setCopiedMovieId(movie.id);
        if (copyTimeoutRef.current) {
          clearTimeout(copyTimeoutRef.current);
        }
        copyTimeoutRef.current = setTimeout(() => {
          setCopiedMovieId((prev) => (prev === movie.id ? null : prev));
        }, 2000);
        showToast('Movie link copied to clipboard!');
      } else {
        showToast('Unable to copy movie link.');
      }
    },
    [showToast]
  );

  // Auto-open shared movie when ?movie=<id> query parameter is present
  useEffect(() => {
    if (!sharedMovieId) {
      lastHandledDeepLinkRef.current = null;
      return;
    }

    if (isLoading || movies.length === 0) return;
    if (lastHandledDeepLinkRef.current === sharedMovieId) return;

    const matchedMovie = movies.find((movie) => movie.id === sharedMovieId);
    if (matchedMovie) {
      lastHandledDeepLinkRef.current = sharedMovieId;
      setSelectedMovie(matchedMovie);
    }
  }, [sharedMovieId, isLoading, movies]);

  // Escape key & scroll lock for PipraTube Embed Player Modal
  useEffect(() => {
    if (!selectedMovie) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMovieModal();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedMovie, closeMovieModal]);

  const filteredMovies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const targetCategory = selectedCategory.toLowerCase();
    const targetGenre = selectedGenre.toLowerCase();
    const targetLanguage = selectedLanguage.toLowerCase();
    const targetYear = selectedYear.toLowerCase();

    return movies.filter((movie) => {
      const movieCategories = getMovieListField(movie.categories, movie.category);
      const movieGenres = getMovieListField(movie.genres, movie.genre);
      const movieLanguages = getMovieListField(movie.languages, movie.language);

      if (
        selectedCategory !== 'All' &&
        !movieCategories.map((c) => c.toLowerCase()).includes(targetCategory)
      ) {
        return false;
      }

      if (
        selectedGenre !== 'All' &&
        !movieGenres.map((g) => g.toLowerCase()).includes(targetGenre)
      ) {
        return false;
      }

      if (
        selectedLanguage !== 'All' &&
        !movieLanguages.map((l) => l.toLowerCase()).includes(targetLanguage)
      ) {
        return false;
      }

      if (
        selectedYear !== 'All' &&
        movie.releaseYear.trim().toLowerCase() !== targetYear
      ) {
        return false;
      }

      if (q) {
        const matchesQuery =
          movie.title.toLowerCase().includes(q) ||
          movie.releaseYear.toLowerCase().includes(q) ||
          movieCategories.some((c) => c.toLowerCase().includes(q)) ||
          movieGenres.some((g) => g.toLowerCase().includes(q)) ||
          movieLanguages.some((l) => l.toLowerCase().includes(q));
        if (!matchesQuery) return false;
      }

      return true;
    });
  }, [
    movies,
    searchQuery,
    selectedCategory,
    selectedGenre,
    selectedLanguage,
    selectedYear,
  ]);

  const activeFilterChips = useMemo(() => {
    const chips: {
      key: FilterSectionKey;
      label: string;
      value: string;
      onRemove: () => void;
    }[] = [];

    if (selectedCategory !== 'All') {
      chips.push({
        key: 'category',
        label: 'Category',
        value: selectedCategory,
        onRemove: () => setSelectedCategory('All'),
      });
    }
    if (selectedGenre !== 'All') {
      chips.push({
        key: 'genre',
        label: 'Genre',
        value: selectedGenre,
        onRemove: () => setSelectedGenre('All'),
      });
    }
    if (selectedLanguage !== 'All') {
      chips.push({
        key: 'language',
        label: 'Language',
        value: selectedLanguage,
        onRemove: () => setSelectedLanguage('All'),
      });
    }
    if (selectedYear !== 'All') {
      chips.push({
        key: 'year',
        label: 'Year',
        value: selectedYear,
        onRemove: () => setSelectedYear('All'),
      });
    }

    return chips;
  }, [selectedCategory, selectedGenre, selectedLanguage, selectedYear]);

  const activeFilterCount = activeFilterChips.length;
  const hasAnyActiveFilterOrSearch = Boolean(searchQuery.trim()) || activeFilterCount > 0;
  const hasInFeedAds = useMemo(
    () =>
      ads.some(
        (ad) => Array.isArray(ad.placements) && ad.placements.includes('movie_in_feed')
      ),
    [ads]
  );

  // Ordered strictly: Category -> Genre -> Language -> Year
  const filterSections = useMemo(
    () => [
      {
        key: 'category' as const,
        title: 'Category',
        subtitle: 'Format',
        options: ['All', ...knownCategories],
        selectedValue: selectedCategory,
        onSelect: setSelectedCategory,
      },
      {
        key: 'genre' as const,
        title: 'Genre',
        subtitle: 'Style',
        options: ['All', ...knownGenres],
        selectedValue: selectedGenre,
        onSelect: setSelectedGenre,
      },
      {
        key: 'language' as const,
        title: 'Language',
        subtitle: 'Audio',
        options: ['All', ...knownLanguages],
        selectedValue: selectedLanguage,
        onSelect: setSelectedLanguage,
      },
      {
        key: 'year' as const,
        title: 'Year',
        subtitle: 'Release',
        options: ['All', ...knownYears],
        selectedValue: selectedYear,
        onSelect: setSelectedYear,
      },
    ],
    [
      knownCategories,
      knownGenres,
      knownLanguages,
      knownYears,
      selectedCategory,
      selectedGenre,
      selectedLanguage,
      selectedYear,
    ]
  );

  const handlePosterError = (movieId: string) => {
    setBrokenPosters((prev) => {
      if (prev[movieId]) return prev;
      return { ...prev, [movieId]: true };
    });
  };

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSelectedGenre('All');
    setSelectedLanguage('All');
    setSelectedYear('All');
  };

  const handleResetAllAndSearch = () => {
    setSearchQuery('');
    handleResetFilters();
  };

  const toggleAccordionSection = (sectionKey: FilterSectionKey) => {
    setExpandedSection((prev) => (prev === sectionKey ? null : sectionKey));
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 transition-colors duration-250">
      {/* Top Navigation */}
      <Navbar />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 pt-18 sm:pt-20 pb-10 space-y-4 sm:space-y-6">
        {/* Search Bar + Filter Button Toolbar */}
        <section className="relative rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-slate-900/80 p-3 sm:p-4 shadow-sm dark:shadow-none">
          <div className="relative space-y-2.5" ref={filterContainerRef}>
            <div className="flex items-center gap-2 w-full">
              {/* Search Bar */}
              <div className="relative flex-1 min-w-0">
                <Search className="w-4.5 h-4.5 text-slate-400 dark:text-slate-500 absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search movies by title..."
                  aria-label="Search movies by title"
                  className="w-full min-h-[44px] pl-9 sm:pl-11 pr-10 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-950/90 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500 transition-all shadow-xs"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Unified Filter Button */}
              <button
                type="button"
                onClick={() => setIsFilterOpen((prev) => !prev)}
                aria-expanded={isFilterOpen}
                aria-haspopup="true"
                className={`shrink-0 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold border transition-all cursor-pointer active:scale-98 shadow-xs ${
                  isFilterOpen || activeFilterCount > 0
                    ? 'bg-cyan-600 text-white border-cyan-600 hover:bg-cyan-700 dark:bg-cyan-500 dark:text-slate-950 dark:border-cyan-500 dark:hover:bg-cyan-400'
                    : 'bg-slate-100 hover:bg-slate-200/80 text-slate-800 border-slate-200 dark:bg-slate-800/90 dark:hover:bg-slate-800 dark:text-slate-100 dark:border-slate-700/80'
                }`}
              >
                <span aria-hidden="true">🎚️</span>
                <span>Filter</span>
                {activeFilterCount > 0 ? (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-extrabold leading-none ${
                      isFilterOpen || activeFilterCount > 0
                        ? 'bg-white/25 text-white dark:bg-slate-950/20 dark:text-slate-950'
                        : 'bg-cyan-600 text-white'
                    }`}
                  >
                    {activeFilterCount}
                  </span>
                ) : null}
                <ChevronDown
                  className={`hidden sm:block w-4 h-4 transition-transform duration-200 ${
                    isFilterOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {/* Mobile Bottom-Sheet Backdrop Overlay */}
            {isFilterOpen && (
              <div
                aria-hidden="true"
                onClick={() => setIsFilterOpen(false)}
                className="sm:hidden fixed inset-0 bg-black/60 backdrop-blur-xs z-40"
              />
            )}

            {/* Interactive Filter Panel: Mobile Bottom-Sheet Drawer / Desktop Popover */}
            {isFilterOpen && (
              <div
                role="dialog"
                aria-label="Filter movies"
                className="fixed inset-x-0 bottom-0 z-50 max-h-[82dvh] rounded-t-2xl flex flex-col sm:absolute sm:inset-auto sm:right-0 sm:top-[calc(100%+0.5rem)] sm:z-40 sm:w-[420px] sm:max-h-[75vh] sm:rounded-2xl border border-slate-200 dark:border-slate-700/90 bg-white dark:bg-slate-900 shadow-2xl ring-1 ring-slate-900/5 dark:ring-white/5 overflow-hidden"
              >
                {/* Sticky Top Header */}
                <div className="shrink-0 px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/80">
                  <div className="sm:hidden w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto mb-2.5" />
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                        Filter Movies
                      </h2>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Select category, genre, language, or release year
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsFilterOpen(false)}
                      aria-label="Close filter panel"
                      className="w-10 h-10 rounded-xl bg-slate-200/80 hover:bg-slate-300/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center text-lg font-bold transition-colors cursor-pointer shrink-0"
                    >
                      <span aria-hidden="true">×</span>
                    </button>
                  </div>
                </div>

                {/* Scrollable Body: 4 Sequential Accordion Sections (Category -> Genre -> Language -> Year) */}
                <div className="flex-1 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800">
                  {filterSections.map((section) => {
                    const isExpanded = expandedSection === section.key;
                    const isSelectedCustom = section.selectedValue !== 'All';

                    return (
                      <div key={section.key} className="bg-white dark:bg-slate-900">
                        <button
                          type="button"
                          onClick={() => toggleAccordionSection(section.key)}
                          aria-expanded={isExpanded}
                          className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-sm font-bold text-slate-900 dark:text-white">
                              {section.title}
                            </span>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              ({section.subtitle})
                            </span>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold max-w-[130px] truncate ${
                                isSelectedCustom
                                  ? 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950'
                                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                              }`}
                            >
                              {section.selectedValue}
                            </span>
                            <ChevronDown
                              className={`w-4 h-4 text-slate-500 dark:text-slate-400 transition-transform duration-200 ${
                                isExpanded ? 'rotate-180' : ''
                              }`}
                            />
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="px-4 pb-3.5 pt-1.5 bg-slate-50/70 dark:bg-slate-950/40">
                            {section.options.length <= 1 ? (
                              <p className="text-xs text-slate-500 dark:text-slate-400 py-1">
                                No options available
                              </p>
                            ) : (
                              <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-0.5">
                                {section.options.map((option) => {
                                  const isOptionActive =
                                    section.selectedValue.toLowerCase() === option.toLowerCase();
                                  return (
                                    <button
                                      key={`${section.key}-${option}`}
                                      type="button"
                                      onClick={() => section.onSelect(option)}
                                      className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                                        isOptionActive
                                          ? 'bg-cyan-600 text-white border-cyan-600 dark:bg-cyan-500 dark:text-slate-950 dark:border-cyan-500 shadow-xs'
                                          : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 dark:border-slate-700'
                                      }`}
                                    >
                                      {option}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Sticky Bottom Footer */}
                <div className="shrink-0 px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/90 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    disabled={activeFilterCount === 0}
                    className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 dark:text-rose-300 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset All</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsFilterOpen(false)}
                    className="flex-1 min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-cyan-600 hover:bg-cyan-700 text-white dark:bg-cyan-500 dark:hover:bg-cyan-400 dark:text-slate-950 transition-colors cursor-pointer shadow-xs"
                  >
                    Show Results ({filteredMovies.length})
                  </button>
                </div>
              </div>
            )}

            {/* Active Removable Filter Chips */}
            {activeFilterChips.length > 0 && (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 pt-0.5">
                {activeFilterChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onRemove}
                    className="shrink-0 min-h-[32px] inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border border-cyan-200 dark:bg-cyan-500/15 dark:hover:bg-cyan-500/25 dark:text-cyan-300 dark:border-cyan-500/30 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>
                      {chip.label}: {chip.value}
                    </span>
                    <span aria-hidden="true" className="font-bold">
                      ×
                    </span>
                  </button>
                ))}

                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="shrink-0 min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-500/10 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Clear All</span>
                </button>
              </div>
            )}
          </div>
        </section>

        <AdSlot placement="movie_top" ads={ads} />

        {/* Error Banner */}
        {error && (
          <div className="rounded-2xl border border-rose-300 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-rose-800 dark:text-rose-300 text-sm font-medium">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => void fetchMovies(searchQuery)}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white cursor-pointer transition-colors self-start sm:self-auto"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Loading Skeleton Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="flex flex-row rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 overflow-hidden animate-pulse min-h-[154px]"
              >
                <div className="w-26 min-[400px]:w-28 sm:w-36 md:w-40 shrink-0 bg-slate-200 dark:bg-slate-800" />
                <div className="flex-1 p-3 sm:p-4 space-y-2.5">
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
                  <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
                  <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-full" />
                  <div className="h-9 bg-slate-200 dark:bg-slate-800 rounded-xl w-32 mt-2" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredMovies.length === 0 ? (
          /* Empty State */
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-8 sm:p-14 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-linear-to-br from-cyan-500/15 to-indigo-500/15 border border-cyan-500/20 flex items-center justify-center mx-auto text-cyan-600 dark:text-cyan-400">
              <Film className="w-8 h-8" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                No movies found
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {hasAnyActiveFilterOrSearch
                  ? 'No movies match your current search or filters.'
                  : 'There are currently no active movies in the library.'}
              </p>
            </div>
            {hasAnyActiveFilterOrSearch && (
              <button
                type="button"
                onClick={handleResetAllAndSearch}
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-cyan-600 hover:bg-cyan-700 text-white dark:bg-cyan-500 dark:hover:bg-cyan-400 dark:text-slate-950 transition-colors cursor-pointer"
              >
                Reset All Filters
              </button>
            )}
          </div>
        ) : (
          /* Horizontal Movie Cards Grid */
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-5">
            {filteredMovies.map((movie, index) => {
              const hasPoster = Boolean(movie.posterUrl) && !brokenPosters[movie.id];
              const hasDownload = Boolean(movie.downloadUrl && movie.downloadUrl.trim());
              const isCopied = copiedMovieId === movie.id;
              const movieCategories = getMovieListField(movie.categories, movie.category);
              const movieLanguages = getMovieListField(movie.languages, movie.language);
              const movieGenres = getMovieListField(movie.genres, movie.genre);

              const visibleCategories = movieCategories.slice(0, 2);
              const extraCategoriesCount = movieCategories.length - visibleCategories.length;
              const visibleLanguages = movieLanguages.slice(0, 2);
              const extraLanguagesCount = movieLanguages.length - visibleLanguages.length;
              const visibleGenres = movieGenres.slice(0, 2);
              const extraGenresCount = movieGenres.length - visibleGenres.length;

              return (
                <React.Fragment key={movie.id}>
                  <article
                    onClick={() => openMovieModal(movie)}
                    className="group flex flex-row overflow-hidden rounded-2xl bg-white dark:bg-slate-900/80 hover:bg-slate-50/80 dark:hover:bg-slate-900 border border-slate-200/90 dark:border-slate-800/90 hover:border-cyan-500/50 dark:hover:border-cyan-500/50 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-lg dark:shadow-none min-h-[154px] sm:min-h-[172px]"
                  >
                  {/* Left Side — Poster Image */}
                  <div className="w-26 min-[400px]:w-28 sm:w-36 md:w-40 shrink-0 relative bg-slate-900 overflow-hidden">
                    {hasPoster ? (
                      <img
                        src={movie.posterUrl}
                        alt={movie.title}
                        onError={() => handlePosterError(movie.id)}
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-linear-to-br from-slate-800 via-indigo-950 to-cyan-950 flex flex-col items-center justify-center p-2 text-center">
                        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center mb-1.5">
                          <Film className="w-4.5 h-4.5 sm:w-5 sm:h-5 text-cyan-300" />
                        </div>
                        <span className="text-[10px] font-semibold text-white/80 line-clamp-2">
                          {movie.title}
                        </span>
                      </div>
                    )}

                    <div className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-black/20 pointer-events-none" />

                    {/* Hover Play Indicator */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/35 backdrop-blur-[1px]">
                      <div className="w-10 h-10 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center shadow-lg shadow-cyan-500/40 group-hover:scale-110 transition-transform">
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      </div>
                    </div>

                    {/* Subtle Year Badge Overlay */}
                    {movie.releaseYear && (
                      <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-black/75 text-white border border-white/20 backdrop-blur-xs">
                        <Calendar className="w-2.5 h-2.5 text-cyan-300" />
                        <span>{movie.releaseYear}</span>
                      </span>
                    )}
                  </div>

                  {/* Right Side — Movie Details & Actions */}
                  <div className="flex-1 min-w-0 p-3 sm:p-4 flex flex-col justify-between">
                    <div className="space-y-1.5 sm:space-y-2 min-w-0">
                      <h2 className="text-sm sm:text-base md:text-lg font-bold leading-snug text-slate-900 dark:text-white line-clamp-2 group-hover:text-cyan-700 dark:group-hover:text-cyan-300 transition-colors">
                        {movie.title}
                      </h2>

                      {/* Compact Color-Coded Pill Badges: Categories, Languages & Genres */}
                      {(movieCategories.length > 0 ||
                        movieLanguages.length > 0 ||
                        movieGenres.length > 0) && (
                        <div className="flex flex-wrap gap-1 sm:gap-1.5">
                          {visibleCategories.map((cat) => (
                            <span
                              key={`cat-${cat}`}
                              className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-md text-[10px] sm:text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30 max-w-full truncate"
                            >
                              <Clapperboard className="w-2.5 h-2.5 shrink-0" />
                              <span className="truncate">{cat}</span>
                            </span>
                          ))}
                          {extraCategoriesCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] sm:text-xs font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200">
                              +{extraCategoriesCount}
                            </span>
                          )}

                          {visibleLanguages.map((lang) => (
                            <span
                              key={`lang-${lang}`}
                              className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-md text-[10px] sm:text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30 max-w-full truncate"
                            >
                              <Globe className="w-2.5 h-2.5 shrink-0" />
                              <span className="truncate">{lang}</span>
                            </span>
                          ))}
                          {extraLanguagesCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] sm:text-xs font-bold bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
                              +{extraLanguagesCount}
                            </span>
                          )}

                          {visibleGenres.map((genre) => (
                            <span
                              key={`genre-${genre}`}
                              className="inline-flex items-center px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-semibold bg-cyan-50 text-cyan-800 border border-cyan-200/80 dark:bg-cyan-500/10 dark:text-cyan-300 dark:border-cyan-500/25 truncate max-w-[110px] sm:max-w-[130px]"
                            >
                              {genre}
                            </span>
                          ))}
                          {extraGenresCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full text-[10px] sm:text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                              +{extraGenresCount}
                            </span>
                          )}
                        </div>
                      )}

                      <p className="line-clamp-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {movie.description || 'Stream this movie directly in the PipraTube HD player.'}
                      </p>
                    </div>

                    {/* Touch-Friendly Bottom Action Row */}
                    <div className="mt-2.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openMovieModal(movie);
                        }}
                        className="flex-1 sm:flex-none min-h-[38px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-cyan-600 hover:bg-cyan-700 text-white dark:bg-cyan-500 dark:hover:bg-cyan-400 dark:text-slate-950 inline-flex items-center justify-center gap-1 transition-all cursor-pointer active:scale-98 shadow-xs whitespace-nowrap"
                      >
                        <span>▶ Watch Now</span>
                      </button>

                      {hasDownload && (
                        <a
                          href={movie.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="flex-1 sm:flex-none min-h-[38px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white inline-flex items-center justify-center gap-1 transition-all active:scale-98 shadow-xs whitespace-nowrap"
                          title="Download movie"
                        >
                          <span>⬇️ Download</span>
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleShareMovie(movie);
                        }}
                        title={isCopied ? 'Copied!' : 'Share movie'}
                        aria-label={isCopied ? 'Copied!' : 'Share movie'}
                        className={`shrink-0 min-h-[38px] min-w-[38px] px-2.5 py-1.5 rounded-xl border inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-all cursor-pointer active:scale-98 shadow-xs ${
                          isCopied
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/40'
                            : 'bg-slate-100 hover:bg-slate-200/80 text-slate-700 border-slate-200 dark:bg-slate-800/90 dark:hover:bg-slate-800 dark:text-slate-200 dark:border-slate-700/80'
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-4 h-4 shrink-0" />
                            <span className="hidden sm:inline">Copied!</span>
                          </>
                        ) : (
                          <Share2 className="w-4 h-4 shrink-0" />
                        )}
                      </button>
                    </div>
                  </div>
                  </article>
                  {hasInFeedAds && (index + 1) % 4 === 0 && (
                    <AdSlot
                      placement="movie_in_feed"
                      ads={ads}
                      className="col-span-full"
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}

        <AdSlot placement="movie_bottom" ads={ads} />
      </main>

      {/* Mobile-Friendly PipraTube Embed Player Modal */}
      {selectedMovie && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="movie-player-modal-title"
          onClick={closeMovieModal}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full max-h-[92dvh] overflow-y-auto bg-slate-950 text-slate-100 border border-slate-800 rounded-2xl shadow-2xl"
          >
            {/* Modal Top Bar */}
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-3.5 sm:px-6 py-3 border-b border-slate-800/90 bg-slate-900/95 backdrop-blur-md">
              <div className="flex items-center gap-2 min-w-0">
                <Link href="/dashboard"> <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shrink-0">
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Dashboard</span>
                </span></Link>
                <span className="text-xs text-slate-400 truncate hidden sm:inline">
                  {selectedMovie.title}
                </span>
              </div>

              <button
                type="button"
                onClick={closeMovieModal}
                aria-label="Close player modal"
                className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white flex items-center justify-center text-xl font-bold transition-colors cursor-pointer shrink-0"
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>

            {/* 16:9 Responsive Embed Player */}
            <div className="p-3 sm:p-5 bg-slate-950">
              <div className="aspect-video w-full rounded-xl overflow-hidden bg-black border border-slate-800">
                {selectedMovie.embedUrl ? (
                  <iframe
                    src={selectedMovie.embedUrl}
                    title={selectedMovie.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    allowFullScreen
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-2 p-6 text-center">
                    <Film className="w-10 h-10 text-slate-500" />
                    <p className="text-sm font-medium">
                      No embed link is available for this movie.
                    </p>
                  </div>
                )}
              </div>

              {/* Movie Info & Conditional Download Button */}
              <div className="mt-4 sm:mt-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-2.5 min-w-0">
                    <h2
                      id="movie-player-modal-title"
                      className="text-base sm:text-2xl font-extrabold text-white leading-snug"
                    >
                      {selectedMovie.title}
                    </h2>

                    {/* Multiple Categories, Languages & Release Year Badges */}
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      {getMovieListField(selectedMovie.categories, selectedMovie.category).map(
                        (cat) => (
                          <span
                            key={`modal-cat-${cat}`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/35"
                          >
                            <Clapperboard className="w-3.5 h-3.5" />
                            <span>{cat}</span>
                          </span>
                        )
                      )}
                      {getMovieListField(selectedMovie.languages, selectedMovie.language).map(
                        (lang) => (
                          <span
                            key={`modal-lang-${lang}`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30"
                          >
                            <Globe className="w-3.5 h-3.5" />
                            <span>{lang}</span>
                          </span>
                        )
                      )}
                      {selectedMovie.releaseYear && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-800 text-slate-200 border border-slate-700">
                          <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                          <span>{selectedMovie.releaseYear}</span>
                        </span>
                      )}
                    </div>

                    {/* Multiple Genres Pill Tags */}
                    {getMovieListField(selectedMovie.genres, selectedMovie.genre).length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {getMovieListField(selectedMovie.genres, selectedMovie.genre).map((g) => (
                          <span
                            key={`modal-genre-${g}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
                          >
                            <Tag className="w-3 h-3" />
                            <span>{g}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full sm:w-auto shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleShareMovie(selectedMovie)}
                      title={copiedMovieId === selectedMovie.id ? 'Copied!' : 'Share movie'}
                      aria-label={copiedMovieId === selectedMovie.id ? 'Copied!' : 'Share movie'}
                      className={`flex-1 sm:flex-initial min-h-[44px] inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-sm font-bold border transition-all active:scale-98 cursor-pointer shrink-0 whitespace-nowrap ${
                        copiedMovieId === selectedMovie.id
                          ? 'bg-emerald-600 text-white border-emerald-500 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/40'
                          : 'bg-slate-100 hover:bg-white text-slate-900 border-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-100 dark:border-slate-700'
                      }`}
                    >
                      {copiedMovieId === selectedMovie.id ? (
                        <>
                          <Check className="w-4 h-4 shrink-0" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="w-4 h-4 shrink-0" />
                          <span>Share</span>
                        </>
                      )}
                    </button>

                    {selectedMovie.downloadUrl && selectedMovie.downloadUrl.trim() && (
                      <a
                        href={selectedMovie.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 sm:flex-initial min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-lg shadow-emerald-600/20 active:scale-98 shrink-0 whitespace-nowrap"
                      >
                        <span>⬇️ Download Video</span>
                      </a>
                    )}
                  </div>
                </div>

                {selectedMovie.description && (
                  <div className="p-3.5 sm:p-4 rounded-xl bg-slate-900/90 border border-slate-800 text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                    {selectedMovie.description}
                  </div>
                )}

                <AdSlot placement="movie_player_bottom" ads={ads} />
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Subtle Share Copy Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 border border-slate-700 dark:border-slate-300 shadow-xl text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap pointer-events-none"
        >
          <Check className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

function MoviePageFallback(): React.JSX.Element {
  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 transition-colors duration-250">
      <Navbar />
      <main className="max-w-7xl mx-auto px-3 sm:px-6 pt-18 sm:pt-20 pb-10 space-y-4 sm:space-y-6">
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-slate-900/80 p-3 sm:p-4 shadow-sm dark:shadow-none">
          <div className="h-11 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="flex flex-row rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 overflow-hidden animate-pulse min-h-[154px]"
            >
              <div className="w-26 min-[400px]:w-28 sm:w-36 md:w-40 shrink-0 bg-slate-200 dark:bg-slate-800" />
              <div className="flex-1 p-3 sm:p-4 space-y-2.5">
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
                <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
                <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-full" />
                <div className="h-9 bg-slate-200 dark:bg-slate-800 rounded-xl w-32 mt-2" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default function MoviePage(): React.JSX.Element {
  return (
    <Suspense fallback={<MoviePageFallback />}>
      <MoviePageContent />
    </Suspense>
  );
}
