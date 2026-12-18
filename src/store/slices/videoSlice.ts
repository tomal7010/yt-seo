import {
  createSlice,
  createAsyncThunk,
  createSelector,
  type PayloadAction,
} from '@reduxjs/toolkit';
import type {
  VideoItem,
  TimeframeFilter,
  MaxSubsFilter,
  VideoTypeFilter,
  SortByFilter,
  ViewMode,
  KpiStats,
  TrendingKeywordItem,
  TrendingKeywordRegionFilter,
  KeywordSeoMetrics,
  AuthSessionUser,
} from '@/types';
import { apiUrl } from '@/lib/api';
import { fetchSavedVideos, getSavedVideoIds } from '@/utils/savedVideos';

export const PAGE_SIZE = 24;

export interface VideoState {
  videos: VideoItem[];
  isLoading: boolean;
  error: string | null;
  isLiveMode: boolean;

  // Filter & Search states
  searchQuery: string;
  selectedTopic: string;
  timeframe: TimeframeFilter;
  minVph: number;
  minOutlier: number;
  maxSubs: MaxSubsFilter;
  videoType: VideoTypeFilter;
  sortBy: SortByFilter;
  viewMode: ViewMode;
  showSavedOnly: boolean;

  // Saved bookmark IDs
  savedVideos: string[];

  // Selected for deep-dive modal
  selectedVideo: VideoItem | null;

  // Pagination
  visibleCount: number;

  // Live API & Modals
  apiKey: string;
  regionCode: string;
  radarTopicQuery: string;
  liveSearchTopic: string;
  liveRegionCode: string;
  isLoadingLive: boolean;
  apiError: string | null;
  isApiModalOpen: boolean;

  // Live YouTube Trending Keywords Radar
  trendingKeywords: TrendingKeywordItem[];
  trendingLoading: boolean;
  trendingError: string | null;
  selectedKeywordRegion: TrendingKeywordRegionFilter;
  selectedKeywordCategory: string;
  isTrendingModalOpen: boolean;

  // Custom Keyword Search & SEO Analysis
  keywordSearchQuery: string;
  searchedKeywordMetrics: KeywordSeoMetrics | null;
  relatedKeywords: TrendingKeywordItem[];
  isAnalyzingKeyword: boolean;
}

const initialState: VideoState = {
  videos: [],
  isLoading: false,
  error: null,
  isLiveMode: false,

  searchQuery: '',
  selectedTopic: 'ALL',
  timeframe: 'ALL',
  minVph: 0,
  minOutlier: 1,
  maxSubs: 'ALL',
  videoType: 'ALL',
  sortBy: 'VIEWS',
  viewMode: 'GRID',
  showSavedOnly: false,

  savedVideos: [],
  selectedVideo: null,
  visibleCount: PAGE_SIZE,

  apiKey: '',
  regionCode: 'BD',
  radarTopicQuery: '',
  liveSearchTopic: '',
  liveRegionCode: 'BD',
  isLoadingLive: false,
  apiError: null,
  isApiModalOpen: false,

  trendingKeywords: [],
  trendingLoading: false,
  trendingError: null,
  selectedKeywordRegion: 'ALL',
  selectedKeywordCategory: 'All',
  isTrendingModalOpen: false,

  keywordSearchQuery: '',
  searchedKeywordMetrics: null,
  relatedKeywords: [],
  isAnalyzingKeyword: false,
};

/**
 * Async Thunk: Fetch Real Viral YouTube Videos via server-side /api/videos proxy
 * Resolves user's assigned API key dynamically from database!
 */
export const fetchVideosThunk = createAsyncThunk<
  { videos: VideoItem[]; isLiveApi: boolean; message?: string; singleVideo?: VideoItem },
  { customQuery?: string; regionCode?: string; reset?: boolean } | undefined,
  { state: { video: VideoState; auth?: { user?: AuthSessionUser | null } }; rejectValue: string }
>('video/fetchVideos', async (params, { getState, rejectWithValue }) => {
  const state = getState();
  const { video } = state;
  const user = state.auth?.user;

  const query = params?.reset
    ? ''
    : params?.customQuery !== undefined
    ? params.customQuery
    : video.radarTopicQuery || video.liveSearchTopic || video.searchQuery || '';

  const region = params?.reset
    ? 'BD'
    : params?.regionCode !== undefined
    ? params.regionCode
    : video.regionCode || video.liveRegionCode || 'BD';

  try {
    const searchParams = new URLSearchParams();
    if (query) searchParams.set('searchTopic', query);
    if (region) searchParams.set('regionCode', region);

    const headers: Record<string, string> = {};
    if (user?.sessionProof) {
      headers['Authorization'] = `Bearer ${user.sessionProof}`;
      headers['x-session-proof'] = user.sessionProof;
    }
    if (user?.token) {
      headers['x-auth-token'] = user.token;
    }
    if (video.apiKey) {
      headers['x-youtube-api-key'] = video.apiKey;
    }

    const res = await fetch(apiUrl(`/api/videos?${searchParams.toString()}`), {
      headers,
    });
    const data = await res.json();

    if (!res.ok || !data.success) {
      return rejectWithValue(data.error || data.message || 'Unable to load video data from YouTube.');
    }

    return {
      videos: data.videos || [],
      isLiveApi: Boolean(data.isLiveApi),
      message: data.message,
      singleVideo: data.singleVideo,
    };
  } catch (err: unknown) {
    const msg =
      err instanceof Error
        ? err.message
        : 'Failed to fetch video data from YouTube.';
    return rejectWithValue(msg);
  }
});

/**
 * Async Thunk: Fetch single video by ID for deep breakdown via /api/videos?id=...
 */
export const fetchSingleVideoThunk = createAsyncThunk<
  VideoItem,
  string,
  { state: { video: VideoState; auth?: { user?: AuthSessionUser | null } }; rejectValue: string }
>('video/fetchSingleVideo', async (videoId: string, { getState, rejectWithValue }) => {
  const state = getState();
  const { video } = state;
  const user = state.auth?.user;

  try {
    const headers: Record<string, string> = {};
    if (user?.sessionProof) {
      headers['Authorization'] = `Bearer ${user.sessionProof}`;
      headers['x-session-proof'] = user.sessionProof;
    }
    if (user?.token) {
      headers['x-auth-token'] = user.token;
    }
    if (video.apiKey) {
      headers['x-youtube-api-key'] = video.apiKey;
    }

    const res = await fetch(
      apiUrl(`/api/videos?id=${encodeURIComponent(videoId)}`),
      { headers }
    );
    const data = await res.json();

    if (!res.ok || !data.success || !data.video) {
      return rejectWithValue(data.error || 'Failed to fetch video breakdown');
    }

    return data.video;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch video breakdown';
    return rejectWithValue(msg);
  }
});

/**
 * Async Thunk: Fetch Live Trending Keywords Radar & Custom Keyword SEO Research from /api/trending-keywords
 */
export const fetchTrendingKeywordsThunk = createAsyncThunk<
  {
    keywords: TrendingKeywordItem[];
    overview?: KeywordSeoMetrics;
    searchedKeyword?: string;
  },
  { query?: string; region?: TrendingKeywordRegionFilter; category?: string } | undefined,
  { state: { video: VideoState; auth?: { user?: AuthSessionUser | null } }; rejectValue: string }
>('video/fetchTrendingKeywords', async (params, { getState, rejectWithValue }) => {
  const state = getState();
  const { video } = state;
  const user = state.auth?.user;

  const region = params?.region ?? video.selectedKeywordRegion ?? 'ALL';
  const category = params?.category ?? video.selectedKeywordCategory ?? 'All';
  const query = params?.query !== undefined ? params.query : video.keywordSearchQuery;

  try {
    const searchParams = new URLSearchParams();
    searchParams.set('region', region);
    searchParams.set('category', category);
    if (query && query.trim()) {
      searchParams.set('q', query.trim());
    }

    const headers: Record<string, string> = {};
    if (user?.sessionProof) {
      headers['Authorization'] = `Bearer ${user.sessionProof}`;
      headers['x-session-proof'] = user.sessionProof;
    }
    if (user?.token) {
      headers['x-auth-token'] = user.token;
    }
    if (video.apiKey) {
      headers['x-youtube-api-key'] = video.apiKey;
    }

    const response = await fetch(
      apiUrl(`/api/trending-keywords?${searchParams.toString()}`),
      {
        headers,
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || `Failed to fetch trending keywords: ${response.statusText}`);
    }

    return {
      keywords: (data.keywords as TrendingKeywordItem[]) || [],
      overview: data.overview as KeywordSeoMetrics | undefined,
      searchedKeyword: data.searchedKeyword as string | undefined,
    };
  } catch (err: unknown) {
    const msg =
      err instanceof Error
        ? err.message
        : 'Failed to load trending keywords.';
    return rejectWithValue(msg);
  }
});

/**
 * Async Thunk: Fetch saved videos directly from the Database API
 */
export const fetchSavedVideosThunk = createAsyncThunk<
  string[],
  void
>('video/fetchSavedVideos', async () => {
  const items = await fetchSavedVideos(true);
  return items.map((v) => v.id);
});

export const videoSlice = createSlice({
  name: 'video',
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
      state.visibleCount = PAGE_SIZE;
    },
    setSelectedTopic: (state, action: PayloadAction<string>) => {
      state.selectedTopic = action.payload;
      state.visibleCount = PAGE_SIZE;
    },
    setTimeframe: (state, action: PayloadAction<TimeframeFilter>) => {
      state.timeframe = action.payload;
      state.visibleCount = PAGE_SIZE;
    },
    setMinVph: (state, action: PayloadAction<number>) => {
      state.minVph = action.payload;
      state.visibleCount = PAGE_SIZE;
    },
    setMinOutlier: (state, action: PayloadAction<number>) => {
      state.minOutlier = action.payload;
      state.visibleCount = PAGE_SIZE;
    },
    setMaxSubs: (state, action: PayloadAction<MaxSubsFilter>) => {
      state.maxSubs = action.payload;
      state.visibleCount = PAGE_SIZE;
    },
    setVideoType: (state, action: PayloadAction<VideoTypeFilter>) => {
      state.videoType = action.payload;
      state.visibleCount = PAGE_SIZE;
    },
    setSortBy: (state, action: PayloadAction<SortByFilter>) => {
      state.sortBy = action.payload;
      state.visibleCount = PAGE_SIZE;
    },
    setViewMode: (state, action: PayloadAction<ViewMode>) => {
      state.viewMode = action.payload;
    },
    setShowSavedOnly: (state, action: PayloadAction<boolean>) => {
      state.showSavedOnly = action.payload;
      state.visibleCount = PAGE_SIZE;
    },
    toggleSavedOnly: (state) => {
      state.showSavedOnly = !state.showSavedOnly;
      state.visibleCount = PAGE_SIZE;
    },
    toggleSaveVideo: (
      state,
      action: PayloadAction<{ id: string; userUid?: string }>
    ) => {
      const { id } = action.payload;
      if (state.savedVideos.includes(id)) {
        state.savedVideos = state.savedVideos.filter((vId) => vId !== id);
      } else {
        state.savedVideos.push(id);
      }
    },
    loadSavedVideos: (state, action: PayloadAction<string[] | string | undefined>) => {
      if (Array.isArray(action.payload)) {
        state.savedVideos = action.payload;
      } else {
        state.savedVideos = getSavedVideoIds();
      }
    },
    setSavedVideos: (state, action: PayloadAction<string[]>) => {
      state.savedVideos = action.payload;
    },
    setSelectedVideo: (state, action: PayloadAction<VideoItem | null>) => {
      state.selectedVideo = action.payload;
    },
    loadMoreVideos: (state, action: PayloadAction<number | undefined>) => {
      const step = action.payload || PAGE_SIZE;
      state.visibleCount += step;
    },
    showAllVideos: (state, action: PayloadAction<number>) => {
      state.visibleCount = action.payload;
    },
    resetFilters: (state) => {
      state.searchQuery = '';
      state.selectedTopic = 'ALL';
      state.timeframe = 'ALL';
      state.minVph = 0;
      state.minOutlier = 1;
      state.maxSubs = 'ALL';
      state.videoType = 'ALL';
      state.sortBy = 'VIEWS';
      state.showSavedOnly = false;
      state.visibleCount = PAGE_SIZE;
    },
    setApiKey: (state, action: PayloadAction<string>) => {
      const cleanKey = action.payload.trim();
      state.apiKey = cleanKey;
      state.isLiveMode = Boolean(cleanKey);
      try {
        if (typeof window !== 'undefined') {
          if (cleanKey) {
            localStorage.setItem('youtube_api_key', cleanKey);
          } else {
            localStorage.removeItem('youtube_api_key');
          }
        }
      } catch {
        // Ignore
      }
      if (!cleanKey) {
        state.videos = [];
        state.trendingKeywords = [];
        state.searchedKeywordMetrics = null;
        state.relatedKeywords = [];
      }
    },
    clearApiKey: (state) => {
      state.apiKey = '';
      state.isLiveMode = false;
      state.videos = [];
      state.trendingKeywords = [];
      state.searchedKeywordMetrics = null;
      state.relatedKeywords = [];
      state.apiError = null;
      state.error = null;
      state.trendingError = null;
      try {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('youtube_api_key');
        }
      } catch {
        // Ignore
      }
    },
    hydrateApiKeyFromStorage: (state) => {
      let key = '';
      try {
        if (typeof window !== 'undefined') {
          const stored = localStorage.getItem('youtube_api_key');
          if (stored && stored.trim()) {
            key = stored.trim();
          }
        }
      } catch {
        // Ignore
      }
      if (!key) {
        const envKey = process.env.NEXT_PUBLIC_YOUTUBE_API_KEY;
        if (typeof envKey === 'string' && envKey.trim()) {
          key = envKey.trim();
        }
      }
      state.apiKey = key;
      state.isLiveMode = Boolean(key);
    },
    setRegionCode: (state, action: PayloadAction<string>) => {
      state.regionCode = action.payload;
      state.liveRegionCode = action.payload;
    },
    setRadarTopicQuery: (state, action: PayloadAction<string>) => {
      state.radarTopicQuery = action.payload;
      state.liveSearchTopic = action.payload;
    },
    setLiveSearchTopic: (state, action: PayloadAction<string>) => {
      state.radarTopicQuery = action.payload;
      state.liveSearchTopic = action.payload;
    },
    setLiveRegionCode: (state, action: PayloadAction<string>) => {
      state.regionCode = action.payload;
      state.liveRegionCode = action.payload;
    },
    setIsApiModalOpen: (state, action: PayloadAction<boolean>) => {
      state.isApiModalOpen = action.payload;
    },

    // Trending Keywords Radar Reducers
    setSelectedKeywordRegion: (
      state,
      action: PayloadAction<TrendingKeywordRegionFilter>
    ) => {
      state.selectedKeywordRegion = action.payload;
    },
    setSelectedKeywordCategory: (state, action: PayloadAction<string>) => {
      state.selectedKeywordCategory = action.payload;
    },
    setIsTrendingModalOpen: (state, action: PayloadAction<boolean>) => {
      state.isTrendingModalOpen = action.payload;
    },

    // Custom Keyword Research Reducers
    setKeywordSearchQuery: (state, action: PayloadAction<string>) => {
      state.keywordSearchQuery = action.payload;
    },
    clearSearchedKeywordMetrics: (state) => {
      state.keywordSearchQuery = '';
      state.searchedKeywordMetrics = null;
      state.relatedKeywords = [];
    },
 
    clearApiError: (state) => {
      state.apiError = null;
    },
  },
  extraReducers: (builder) => {
    // 1. fetchVideosThunk
    builder.addCase(fetchVideosThunk.pending, (state) => {
      state.isLoading = state.videos.length === 0;
      state.isLoadingLive = true;
      state.error = null;
      state.apiError = null;
    });
    builder.addCase(fetchVideosThunk.fulfilled, (state, action) => {
      state.isLoading = false;
      state.isLoadingLive = false;
      state.videos = action.payload.videos;
      state.isLiveMode = action.payload.isLiveApi;
      state.error = null;
      state.apiError = null;
      state.isApiModalOpen = false;
      if (action.payload.singleVideo) {
        state.selectedVideo = action.payload.singleVideo;
      }
    });
    builder.addCase(fetchVideosThunk.rejected, (state, action) => {
      state.isLoading = false;
      state.isLoadingLive = false;
      state.videos = [];
      state.error = action.payload || 'Failed to fetch video data.';
      state.apiError = action.payload || 'Failed to retrieve data from API.';
    });

    // 2. fetchSingleVideoThunk
    builder.addCase(fetchSingleVideoThunk.fulfilled, (state, action) => {
      state.selectedVideo = action.payload;
    });

    // 3. fetchTrendingKeywordsThunk
    builder.addCase(fetchTrendingKeywordsThunk.pending, (state) => {
      state.trendingLoading = true;
      state.isAnalyzingKeyword = true;
      state.trendingError = null;
    });
    builder.addCase(fetchTrendingKeywordsThunk.fulfilled, (state, action) => {
      state.trendingLoading = false;
      state.isAnalyzingKeyword = false;
      state.trendingError = null;
      if (action.payload.searchedKeyword) {
        state.searchedKeywordMetrics = action.payload.overview || null;
        state.relatedKeywords = action.payload.keywords;
      } else {
        state.trendingKeywords = action.payload.keywords;
      }
    });
    builder.addCase(fetchTrendingKeywordsThunk.rejected, (state, action) => {
      state.trendingLoading = false;
      state.isAnalyzingKeyword = false;
      state.trendingKeywords = [];
      state.searchedKeywordMetrics = null;
      state.relatedKeywords = [];
      state.trendingError = action.payload || 'Failed to load trending keywords.';
    });

    // 4. fetchSavedVideosThunk
    builder.addCase(fetchSavedVideosThunk.fulfilled, (state, action) => {
      state.savedVideos = action.payload;
    });
  },
});

export const {
  setSearchQuery,
  setSelectedTopic,
  setTimeframe,
  setMinVph,
  setMinOutlier,
  setMaxSubs,
  setVideoType,
  setSortBy,
  setViewMode,
  setShowSavedOnly,
  toggleSavedOnly,
  toggleSaveVideo,
  loadSavedVideos,
  setSavedVideos,
  setSelectedVideo,
  loadMoreVideos,
  showAllVideos,
  resetFilters,
  setApiKey,
  clearApiKey,
  hydrateApiKeyFromStorage,
  setRegionCode,
  setRadarTopicQuery,
  setLiveSearchTopic,
  setLiveRegionCode,
  setIsApiModalOpen,
  setSelectedKeywordRegion,
  setSelectedKeywordCategory,
  setIsTrendingModalOpen,
  setKeywordSearchQuery,
  clearSearchedKeywordMetrics,
  clearApiError,
} = videoSlice.actions;

// ==========================================
// Memoized Redux Selectors
// ==========================================

export const selectVideoState = (state: { video: VideoState }) => state.video;

export const selectFilteredVideos = createSelector(
  [selectVideoState],
  (video): VideoItem[] => {
    const {
      videos,
      showSavedOnly,
      savedVideos,
      selectedTopic,
      searchQuery,
      timeframe,
      minVph,
      minOutlier,
      maxSubs,
      videoType,
      sortBy,
    } = video;

    return videos
      .filter((v) => {
        // Saved filter
        if (showSavedOnly && !savedVideos.includes(v.id)) return false;

        // Topic Filter
        if (selectedTopic !== 'ALL') {
          const cat = v.category.toLowerCase();
          const topic = selectedTopic.toLowerCase();
          if (!cat.includes(topic) && !v.tags.some((t) => t.toLowerCase().includes(topic))) {
            return false;
          }
        }

        // Search Query Filter
        if (searchQuery.trim() !== '') {
          const q = searchQuery.toLowerCase().trim();
          const matchTitle = v.title.toLowerCase().includes(q);
          const matchChannel = v.channelName.toLowerCase().includes(q);
          const matchCategory = v.category.toLowerCase().includes(q);
          const matchTags = v.tags.some((t) => t.toLowerCase().includes(q));
          const matchId = v.id.toLowerCase() === q;
          if (!matchTitle && !matchChannel && !matchCategory && !matchTags && !matchId) {
            // Fuzzy / Word-level fallback for multi-word queries
            const tokens = q.split(/\s+/).filter((w) => w.length > 2);
            if (tokens.length > 1) {
              const tokenMatch = tokens.some(
                (t) =>
                  v.title.toLowerCase().includes(t) ||
                  v.tags.some((tag) => tag.toLowerCase().includes(t)) ||
                  v.category.toLowerCase().includes(t)
              );
              if (!tokenMatch) return false;
            } else {
              return false;
            }
          }
        }

        // Timeframe Filter
        const hoursOld =
          (Date.now() - new Date(v.publishedAt).getTime()) / (1000 * 60 * 60);
        if (timeframe === '24H' && hoursOld > 24) return false;
        if (timeframe === '7D' && hoursOld > 24 * 7) return false;
        if (timeframe === '30D' && hoursOld > 24 * 30) return false;

        // Minimum VPH Filter
        if (v.vph < minVph) return false;

        // Minimum Outlier Multiplier Filter
        if (v.outlierScore < minOutlier) return false;

        // Subscriber Size Filter (Find small channels with big views)
        if (maxSubs === 'UNDER_10K' && v.channelSubs >= 10000) return false;
        if (maxSubs === 'UNDER_50K' && v.channelSubs >= 50000) return false;
        if (maxSubs === 'UNDER_100K' && v.channelSubs >= 100000) return false;

        // Video Type (Long vs Shorts)
        if (videoType === 'LONG' && v.isShort) return false;
        if (videoType === 'SHORTS' && !v.isShort) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'VIEWS') return b.views - a.views;
        if (sortBy === 'VPH') return b.vph - a.vph;
        if (sortBy === 'OUTLIER') return b.outlierScore - a.outlierScore;
        if (sortBy === 'ENGAGEMENT') return b.engagementRate - a.engagementRate;
        if (sortBy === 'RECENT') {
          return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
        }
        return 0;
      });
  }
);

export const selectDisplayedVideos = createSelector(
  [selectFilteredVideos, (state: { video: VideoState }) => state.video.visibleCount],
  (filtered, visibleCount): VideoItem[] => {
    return filtered.slice(0, visibleCount);
  }
);

export const selectKpiStats = createSelector(
  [selectFilteredVideos],
  (filtered): KpiStats => {
    if (filtered.length === 0) {
      return { avgVph: 0, maxOutlier: 0, totalViews: 0, topEngagement: 0 };
    }
    const totalViews = filtered.reduce((acc, v) => acc + v.views, 0);
    const avgVph = Math.round(
      filtered.reduce((acc, v) => acc + v.vph, 0) / filtered.length
    );
    const maxOutlier = Math.max(...filtered.map((v) => v.outlierScore));
    const topEngagement = Math.max(...filtered.map((v) => v.engagementRate));
    return { avgVph, maxOutlier, totalViews, topEngagement };
  }
);

export const selectHasActiveFilters = createSelector(
  [selectVideoState],
  (video): boolean => {
    return Boolean(
      video.minVph > 0 ||
      video.minOutlier > 1 ||
      video.maxSubs !== 'ALL' ||
      video.timeframe !== 'ALL' ||
      video.selectedTopic !== 'ALL' ||
      video.searchQuery.trim() !== ''
    );
  }
);

export const selectTrendingKeywords = (state: { video: VideoState }) =>
  state.video.trendingKeywords;

export const selectTrendingLoading = (state: { video: VideoState }) =>
  state.video.trendingLoading;

export const selectTrendingError = (state: { video: VideoState }) =>
  state.video.trendingError;

export const selectSelectedKeywordRegion = (state: { video: VideoState }) =>
  state.video.selectedKeywordRegion;

export const selectSelectedKeywordCategory = (state: { video: VideoState }) =>
  state.video.selectedKeywordCategory;

export const selectIsTrendingModalOpen = (state: { video: VideoState }) =>
  state.video.isTrendingModalOpen;

export const selectKeywordSearchQuery = (state: { video: VideoState }) =>
  state.video.keywordSearchQuery;

export const selectSearchedKeywordMetrics = (state: { video: VideoState }) =>
  state.video.searchedKeywordMetrics;

export const selectRelatedKeywords = (state: { video: VideoState }) =>
  state.video.relatedKeywords;

export const selectIsAnalyzingKeyword = (state: { video: VideoState }) =>
  state.video.isAnalyzingKeyword;

export default videoSlice.reducer;
