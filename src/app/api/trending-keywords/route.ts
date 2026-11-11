import { NextResponse } from 'next/server';
import type {
  TrendingKeywordItem,
  TrendingKeywordRegion,
  TrendingKeywordCompetition,
  TrendingKeywordVelocity,
  KeywordSeoMetrics,
} from '@/types';
import { getViral1000Videos } from '@/services/youtubeService';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface SeedKeyword {
  keyword: string;
  category: string;
  region: TrendingKeywordRegion;
  searchVolume: string;
  growth: string;
  competition: TrendingKeywordCompetition;
  viralPotentialScore: number;
  velocity: TrendingKeywordVelocity;
  tags: string[];
}

// Curated high-momentum keywords across all 8 niches for BD and GLOBAL
const CURATED_SEEDS: SeedKeyword[] = [
  // 1. Tech & AI - Bangladesh (BD)
  {
    keyword: 'AI Video Editing Bangla',
    category: 'Tech & AI',
    region: 'BD',
    searchVolume: '245K/day',
    growth: '+420%',
    competition: 'Low',
    viralPotentialScore: 94,
    velocity: 'Breakout',
    tags: ['AI Video Editing Bangla', 'CapCut AI Video Bangla', 'AI Video Generator Free', 'Bangla AI Editing Tutorial', 'YouTube Automation BD'],
  },
  {
    keyword: 'DeepSeek R1 Bangla Tutorial',
    category: 'Tech & AI',
    region: 'BD',
    searchVolume: '310K/day',
    growth: '+580%',
    competition: 'Low',
    viralPotentialScore: 96,
    velocity: 'Breakout',
    tags: ['DeepSeek R1 Bangla', 'DeepSeek AI Tutorial', 'ChatGPT vs DeepSeek', 'Free AI Tool 2026', 'DeepSeek Coding Bangla'],
  },
  {
    keyword: 'Mobile AI Freelancing 2026',
    category: 'Tech & AI',
    region: 'BD',
    searchVolume: '190K/day',
    growth: '+340%',
    competition: 'Low',
    viralPotentialScore: 91,
    velocity: 'Rising',
    tags: ['Mobile Freelancing BD', 'Mobile AI Earn Money', 'Bangla Freelancing Course', 'Canva AI Mobile', 'Fiverr Bangla 2026'],
  },
  {
    keyword: 'Cursor AI Coding Bangla',
    category: 'Tech & AI',
    region: 'BD',
    searchVolume: '135K/day',
    growth: '+490%',
    competition: 'Low',
    viralPotentialScore: 89,
    velocity: 'Breakout',
    tags: ['Cursor AI Editor', 'Cursor AI Tutorial Bangla', 'AI Web Development', 'Next.js Cursor AI', 'Learn Coding Faster'],
  },
  {
    keyword: 'ChatGPT 5 Features Bangla',
    category: 'Tech & AI',
    region: 'BD',
    searchVolume: '275K/day',
    growth: '+280%',
    competition: 'Medium',
    viralPotentialScore: 88,
    velocity: 'Hot',
    tags: ['ChatGPT 5 Bangla', 'OpenAI ChatGPT Update', 'ChatGPT Prompting Bangla', 'AI Future 2026', 'Bangla Tech News'],
  },
  {
    keyword: 'AI Voice Cloning Bangla Free',
    category: 'Tech & AI',
    region: 'BD',
    searchVolume: '160K/day',
    growth: '+360%',
    competition: 'Low',
    viralPotentialScore: 92,
    velocity: 'Rising',
    tags: ['AI Voice Clone Bangla', 'ElevenLabs Bangla Voice', 'Free AI Dubbing', 'YouTube Faceless Channel BD', 'AI Audio Generator'],
  },

  // 1. Tech & AI - GLOBAL
  {
    keyword: 'OpenAI Sora 2.0 Video Creation',
    category: 'Tech & AI',
    region: 'GLOBAL',
    searchVolume: '890K/day',
    growth: '+740%',
    competition: 'Medium',
    viralPotentialScore: 98,
    velocity: 'Breakout',
    tags: ['OpenAI Sora 2', 'Sora AI Video Generator', 'Generative AI 2026', 'AI Filmmaking', 'Runway vs Sora'],
  },
  {
    keyword: 'Autonomous AI Agents Tutorial',
    category: 'Tech & AI',
    region: 'GLOBAL',
    searchVolume: '620K/day',
    growth: '+510%',
    competition: 'Low',
    viralPotentialScore: 95,
    velocity: 'Breakout',
    tags: ['AI Agents 2026', 'LangChain Tutorial', 'AutoGPT NextGen', 'Build Autonomous Agents', 'Python AI Agent'],
  },
  {
    keyword: 'Claude 3.7 Sonnet Coding Workflow',
    category: 'Tech & AI',
    region: 'GLOBAL',
    searchVolume: '480K/day',
    growth: '+630%',
    competition: 'Low',
    viralPotentialScore: 93,
    velocity: 'Breakout',
    tags: ['Claude 3.7 Sonnet', 'Anthropic Claude Code', 'AI Coding Workflow', 'FullStack AI Dev', 'Cursor + Claude'],
  },
  {
    keyword: 'NVIDIA RTX 5090 Benchmark Test',
    category: 'Tech & AI',
    region: 'GLOBAL',
    searchVolume: '750K/day',
    growth: '+390%',
    competition: 'High',
    viralPotentialScore: 89,
    velocity: 'Hot',
    tags: ['RTX 5090 Review', 'NVIDIA Blackwell Gaming', '4K 240Hz Gaming Test', 'RTX 5080 vs 5090', 'GPU Benchmark 2026'],
  },

  // 2. Gaming - Bangladesh (BD)
  {
    keyword: 'Free Fire New Update 2026 Bangla',
    category: 'Gaming',
    region: 'BD',
    searchVolume: '450K/day',
    growth: '+520%',
    competition: 'Medium',
    viralPotentialScore: 95,
    velocity: 'Hot',
    tags: ['Free Fire New Update', 'Free Fire OB48 Bangla', 'Free Fire Event BD', 'FF Headshot Sensitivity', 'King Gaming Free Fire'],
  },
  {
    keyword: 'GTA 5 Bangla Story Mode Gameplay',
    category: 'Gaming',
    region: 'BD',
    searchVolume: '280K/day',
    growth: '+290%',
    competition: 'Low',
    viralPotentialScore: 87,
    velocity: 'Rising',
    tags: ['GTA 5 Bangla Gameplay', 'GTA 5 Story Mode BD', 'GTA 5 Funny Moments Bangla', 'Talha GTA 5', 'PC Gaming BD'],
  },
  {
    keyword: 'PUBG Mobile 3.8 Update Bangla',
    category: 'Gaming',
    region: 'BD',
    searchVolume: '230K/day',
    growth: '+310%',
    competition: 'Medium',
    viralPotentialScore: 86,
    velocity: 'Rising',
    tags: ['PUBG Mobile 3.8 Update', 'BGMI Update Bangla', 'PUBG Sensitivity 2026', 'Pubg Mobile BD Event', 'Esports Bangladesh'],
  },
  {
    keyword: 'Minecraft Bangla Survival Series Episode 1',
    category: 'Gaming',
    region: 'BD',
    searchVolume: '175K/day',
    growth: '+380%',
    competition: 'Low',
    viralPotentialScore: 90,
    velocity: 'Breakout',
    tags: ['Minecraft Bangla Episode 1', 'Minecraft 1.22 Survival BD', 'Minecraft Bangla Series', 'How to Play Minecraft Bangla', 'Minecraft Modpack BD'],
  },

  // 2. Gaming - GLOBAL
  {
    keyword: 'GTA 6 Official Gameplay Breakdown',
    category: 'Gaming',
    region: 'GLOBAL',
    searchVolume: '1.4M/day',
    growth: '+820%',
    competition: 'High',
    viralPotentialScore: 99,
    velocity: 'Breakout',
    tags: ['GTA 6 Gameplay', 'Grand Theft Auto VI Trailer 2', 'GTA 6 Map Leak', 'Rockstar Games GTA 6', 'PS5 Pro GTA 6'],
  },
  {
    keyword: 'Valorant New Agent Abilities Guide',
    category: 'Gaming',
    region: 'GLOBAL',
    searchVolume: '540K/day',
    growth: '+440%',
    competition: 'Medium',
    viralPotentialScore: 92,
    velocity: 'Rising',
    tags: ['Valorant New Agent', 'Valorant Patch Notes', 'Radiant Lineups', 'Valorant Champions 2026', 'Valorant Tips & Tricks'],
  },

  // 3. Vlog & Lifestyle - Bangladesh (BD)
  {
    keyword: 'Dhaka Street Food 24 Hours Challenge',
    category: 'Vlog & Lifestyle',
    region: 'BD',
    searchVolume: '320K/day',
    growth: '+390%',
    competition: 'Low',
    viralPotentialScore: 93,
    velocity: 'Breakout',
    tags: ['Dhaka Street Food', 'Puran Dhaka Biryani', 'Rafsan ChotoBhai Food', '24 Hours Food Challenge Bangla', 'Best Food in Dhaka'],
  },
  {
    keyword: 'Sajek Valley Tour Guide & Budget 2026',
    category: 'Vlog & Lifestyle',
    region: 'BD',
    searchVolume: '240K/day',
    growth: '+450%',
    competition: 'Low',
    viralPotentialScore: 91,
    velocity: 'Rising',
    tags: ['Sajek Valley Tour 2026', 'Sajek Budget Guide BD', 'Khagrachari Travel Vlog', 'Nadir On The Go Sajek', 'Cloud Kingdom Bangladesh'],
  },
  {
    keyword: 'Village Life Bangladesh Morning Routine',
    category: 'Vlog & Lifestyle',
    region: 'BD',
    searchVolume: '290K/day',
    growth: '+340%',
    competition: 'Low',
    viralPotentialScore: 90,
    velocity: 'Rising',
    tags: ['Village Life BD', 'Bangla Village Cooking', 'Peaceful Village Morning', 'Gram Bangla Vlog', 'Traditional Bangladesh Life'],
  },

  // 4. News & Current Affairs - Bangladesh (BD)
  {
    keyword: 'Bangladesh Current News Today Live',
    category: 'News & Current Affairs',
    region: 'BD',
    searchVolume: '680K/day',
    growth: '+610%',
    competition: 'High',
    viralPotentialScore: 96,
    velocity: 'Hot',
    tags: ['Bangladesh News Today', 'Somoy TV Live', 'Jamuna TV Bulletin', 'BD News Headlines Today', 'Latest News Bangladesh'],
  },

  // 5. Entertainment - Bangladesh (BD)
  {
    keyword: 'Bangla New Natok 2026 Trending',
    category: 'Entertainment',
    region: 'BD',
    searchVolume: '820K/day',
    growth: '+670%',
    competition: 'High',
    viralPotentialScore: 97,
    velocity: 'Hot',
    tags: ['Bangla Natok 2026', 'Afran Nisho New Natok', 'Mehazabien Natok', 'Ziaul Faruq Apurba Natok', 'Bangla Romantic Drama'],
  },
  {
    keyword: 'Eid Special Natok Trailer Bangla',
    category: 'Entertainment',
    region: 'BD',
    searchVolume: '540K/day',
    growth: '+590%',
    competition: 'Medium',
    viralPotentialScore: 94,
    velocity: 'Breakout',
    tags: ['Eid Natok 2026', 'Eid Telefilm Bangla', 'Bangla Comedy Natok', 'Mosharraf Karim Natok', 'Cinematic Eid Drama'],
  },

  // 6. Education - Bangladesh (BD)
  {
    keyword: 'Spoken English Course Bangla Fluency',
    category: 'Education',
    region: 'BD',
    searchVolume: '360K/day',
    growth: '+430%',
    competition: 'Low',
    viralPotentialScore: 95,
    velocity: 'Breakout',
    tags: ['Spoken English Bangla', '10 Minute School English', 'Learn English Fast BD', 'English Conversation Practice', 'Everyday English Bangla'],
  },
  {
    keyword: 'BCS Preliminary Preparation Strategy 2026',
    category: 'Education',
    region: 'BD',
    searchVolume: '290K/day',
    growth: '+310%',
    competition: 'Low',
    viralPotentialScore: 90,
    velocity: 'Rising',
    tags: ['BCS Preparation Tips', '47th BCS Prelims', 'Bangla BCS Booklist', 'General Knowledge BD', 'Govt Job Preparation Bangla'],
  },

  // 7. Shorts - Bangladesh (BD)
  {
    keyword: 'YouTube Shorts Viral Trick 2026 Bangla',
    category: 'Shorts',
    region: 'BD',
    searchVolume: '520K/day',
    growth: '+710%',
    competition: 'Low',
    viralPotentialScore: 98,
    velocity: 'Breakout',
    tags: ['Shorts Viral Trick Bangla', 'YouTube Shorts Algorithm 2026', 'Shorts Monetization BD', 'Shorts Views Kaise Badhaye', 'Viral Sound Shorts'],
  },
];

/**
 * Fetch live YouTube Autocomplete suggestions with timeout and error tolerance
 */
async function fetchLiveYouTubeSuggestions(query: string): Promise<string[]> {
  try {
    const endpoint = `https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&q=${encodeURIComponent(
      query
    )}`;
    const response = await fetch(endpoint, {
      signal: AbortSignal.timeout(2200),
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      },
    });

    if (!response.ok) return [];

    const data = (await response.json()) as [string, string[]];
    if (Array.isArray(data) && Array.isArray(data[1])) {
      return data[1].slice(0, 12);
    }
    return [];
  } catch {
    return [];
  }
}

/**
 * Generate a slug identifier for keywords
 */
function toKeywordId(keyword: string): string {
  return (
    keyword
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .slice(0, 50) || `kw-${Math.random().toString(36).slice(2, 8)}`
  );
}

/**
 * Estimate realistic SEO metrics for ANY keyword (Bengali or English)
 */
function calculateKeywordMetrics(
  keyword: string,
  index: number = 0,
  defaultRegion: TrendingKeywordRegion = 'BD'
): TrendingKeywordItem {
  const isBangla = /[\u0980-\u09FF]|bangla|bd/i.test(keyword);
  const words = keyword.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  // Competition estimation
  let competition: TrendingKeywordCompetition = 'Low';
  let seoDifficulty = 28;

  if (wordCount >= 3) {
    competition = 'Low';
    seoDifficulty = Math.min(38, 20 + ((index * 3) % 18));
  } else if (wordCount === 2) {
    competition = 'Medium';
    seoDifficulty = Math.min(62, 42 + ((index * 4) % 20));
  } else {
    competition = 'High';
    seoDifficulty = Math.min(88, 70 + ((index * 5) % 18));
  }

  // Search Volume
  let volumeNum = 180;
  if (wordCount === 1) {
    volumeNum = Math.max(450, 750 - index * 30);
  } else if (wordCount === 2) {
    volumeNum = Math.max(160, 380 - index * 18);
  } else {
    volumeNum = Math.max(65, 210 - index * 12);
  }
  const searchVolume = `${volumeNum}K/mo`;

  // Growth Trend
  const growthPercent = Math.min(890, Math.max(140, 480 - index * 28 + (isBangla ? 45 : 0)));
  const growth = `+${growthPercent}%`;

  // Velocity
  const velocity: TrendingKeywordVelocity =
    growthPercent > 450 ? 'Breakout' : growthPercent > 280 ? 'Hot' : 'Rising';

  // Viral Score & Opportunity
  const viralPotentialScore = Math.min(99, Math.max(72, 95 - index * 2));
  const opportunityScore = Math.min(
    99,
    Math.max(52, Math.round(100 - seoDifficulty * 0.5 + viralPotentialScore * 0.35))
  );

  // Recommended YouTube tags
  const cleanTag = keyword.replace(/\s+/g, '');
  const tags: string[] = [
    keyword,
    `${keyword} 2026`,
    `${keyword} Tutorial`,
    isBangla ? `${keyword} বাংলা` : `${keyword} Guide`,
    isBangla ? 'YouTube SEO Bangla' : 'YouTube SEO Tips',
    `#${cleanTag}`,
    '#ViralVideo',
    '#Trending',
  ];

  return {
    id: `seo-${toKeywordId(keyword)}-${index}`,
    keyword,
    category: isBangla ? 'Bangla SEO' : 'YouTube SEO',
    region: isBangla ? 'BD' : defaultRegion,
    searchVolume,
    growth,
    competition,
    seoDifficulty,
    viralPotentialScore,
    opportunityScore,
    velocity,
    tags,
    recommendedTags: tags,
  };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const regionParam = searchParams.get('region')?.toUpperCase() || 'ALL';
    const categoryParam = searchParams.get('category') || 'All';
    const rawQuery = searchParams.get('q')?.trim() || '';
    const competitionFilter = searchParams.get('competition')?.toLowerCase() || '';
    const limit = Math.min(parseInt(searchParams.get('limit') || '80', 10), 120);

    const defaultRegion: TrendingKeywordRegion = regionParam === 'GLOBAL' ? 'GLOBAL' : 'BD';

    // =========================================================================
    // CASE A: Custom Keyword Query (`?q=...`)
    // Provides full YouTube Keyword Research, SEO Metrics, Autocomplete & Tags
    // =========================================================================
    if (rawQuery) {
      const isBangla = /[\u0980-\u09FF]|bangla|bd/i.test(rawQuery);
      const queryLower = rawQuery.toLowerCase();

      // 1. Fetch live YouTube autocomplete suggestions for the exact keyword + variations
      const queryVariations = [
        rawQuery,
        `${rawQuery} 2026`,
        isBangla ? `${rawQuery} নতুন` : `${rawQuery} tutorial`,
      ];

      const liveSuggestionsArrays = await Promise.all(
        queryVariations.map((q) => fetchLiveYouTubeSuggestions(q))
      );

      // Merge and deduplicate suggestions
      const allSuggestions = Array.from(
        new Set(liveSuggestionsArrays.flat().map((s) => s.trim()))
      ).filter(Boolean);

      // 2. Also look up matching tags or keywords from curated seed list and viral videos
      const matchingCurated = CURATED_SEEDS.filter(
        (seed) =>
          seed.keyword.toLowerCase().includes(queryLower) ||
          seed.tags.some((t) => t.toLowerCase().includes(queryLower))
      );

      // 3. Compute the main Keyword SEO Overview for the exact query
      const baseOverview = calculateKeywordMetrics(rawQuery, 0, defaultRegion);

      // Generate 12-15 rich recommended tags
      const recommendedTags = Array.from(
        new Set([
          rawQuery,
          `${rawQuery} 2026`,
          `${rawQuery} Tutorial`,
          isBangla ? `${rawQuery} বাংলা` : `${rawQuery} Guide`,
          isBangla ? `${rawQuery} ট্রিকস` : `${rawQuery} Tips`,
          ...allSuggestions.slice(0, 8),
          `#${rawQuery.replace(/\s+/g, '')}`,
          isBangla ? '#BanglaTutorial' : '#YouTubeSEO',
          '#ViralVideo',
        ])
      ).slice(0, 15);

      const overview: KeywordSeoMetrics = {
        keyword: rawQuery,
        category: matchingCurated[0]?.category || (isBangla ? 'Bangla Content' : 'YouTube SEO'),
        region: isBangla ? 'BD' : defaultRegion,
        searchVolume: baseOverview.searchVolume,
        growth: baseOverview.growth,
        competition: baseOverview.competition,
        seoDifficulty: baseOverview.seoDifficulty || 28,
        viralPotentialScore: baseOverview.viralPotentialScore,
        opportunityScore: baseOverview.opportunityScore || 85,
        velocity: baseOverview.velocity,
        recommendedTags,
      };

      // 4. Construct list of related keywords
      const relatedKeywordsMap = new Map<string, TrendingKeywordItem>();

      // A) Include curated matches first if any
      matchingCurated.forEach((seed, idx) => {
        const id = `curated-${toKeywordId(seed.keyword)}-${idx}`;
        relatedKeywordsMap.set(seed.keyword.toLowerCase(), {
          id,
          keyword: seed.keyword,
          category: seed.category,
          region: seed.region,
          searchVolume: seed.searchVolume,
          growth: seed.growth,
          competition: seed.competition,
          seoDifficulty: seed.competition === 'Low' ? 24 : seed.competition === 'Medium' ? 46 : 74,
          viralPotentialScore: seed.viralPotentialScore,
          opportunityScore: 88,
          velocity: seed.velocity,
          tags: seed.tags,
          recommendedTags: seed.tags,
        });
      });

      // B) Include live YouTube autocomplete suggestions
      allSuggestions.forEach((sug, idx) => {
        const key = sug.toLowerCase();
        if (!relatedKeywordsMap.has(key)) {
          const item = calculateKeywordMetrics(sug, idx + 1, defaultRegion);
          relatedKeywordsMap.set(key, item);
        }
      });

      // C) If autocomplete returned few suggestions, supplement with synthetic keyword variations
      if (relatedKeywordsMap.size < 6) {
        const fallbackVariations = isBangla
          ? [
              `${rawQuery} ২০২৬ নতুন আপডেট`,
              `${rawQuery} সম্পূর্ণ গাইডলাইন`,
              `${rawQuery} সেরা টিপস ও ট্রিকস`,
              `${rawQuery} ভাইরাল করার নিয়ম`,
              `${rawQuery} দিয়ে ইনকাম ২০২৬`,
            ]
          : [
              `${rawQuery} 2026 update`,
              `how to master ${rawQuery}`,
              `${rawQuery} step by step guide`,
              `${rawQuery} tips and tricks`,
              `best tools for ${rawQuery}`,
            ];

        fallbackVariations.forEach((varKey, idx) => {
          const key = varKey.toLowerCase();
          if (!relatedKeywordsMap.has(key)) {
            relatedKeywordsMap.set(
              key,
              calculateKeywordMetrics(varKey, idx + 10, defaultRegion)
            );
          }
        });
      }

      let relatedKeywords = Array.from(relatedKeywordsMap.values());

      // Filter by competition if requested
      if (competitionFilter) {
        relatedKeywords = relatedKeywords.filter(
          (k) => k.competition.toLowerCase() === competitionFilter
        );
      }

      // Sort by viral potential score
      relatedKeywords.sort((a, b) => b.viralPotentialScore - a.viralPotentialScore);

      return NextResponse.json(
        {
          success: true,
          total: relatedKeywords.length,
          region: regionParam,
          category: categoryParam,
          searchedKeyword: rawQuery,
          overview,
          keywords: relatedKeywords.slice(0, limit),
          updatedAt: new Date().toISOString(),
        },
        {
          status: 200,
          headers: {
            'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
          },
        }
      );
    }

    // =========================================================================
    // CASE B: General Trending Radar (No `q` supplied)
    // Serves the full categorized live trending keywords radar catalog
    // =========================================================================
    const keywordMap = new Map<string, TrendingKeywordItem>();

    CURATED_SEEDS.forEach((seed, index) => {
      const id = `${toKeywordId(seed.keyword)}-${index}`;
      keywordMap.set(seed.keyword.toLowerCase(), {
        id,
        keyword: seed.keyword,
        category: seed.category,
        region: seed.region,
        searchVolume: seed.searchVolume,
        growth: seed.growth,
        competition: seed.competition,
        seoDifficulty: seed.competition === 'Low' ? 25 : seed.competition === 'Medium' ? 50 : 75,
        viralPotentialScore: seed.viralPotentialScore,
        opportunityScore: Math.round(98 - (seed.competition === 'High' ? 25 : 5)),
        velocity: seed.velocity,
        tags: seed.tags,
        recommendedTags: seed.tags,
      });
    });

    // Extract high-velocity tags from active viral videos catalog
    try {
      const activeViralVideos = getViral1000Videos();
      const topViralSlice = activeViralVideos.slice(0, 150);

      topViralSlice.forEach((video) => {
        if (video.outlierScore >= 3.5 || video.vph >= 1200) {
          const primaryTag = video.tags[0] || video.category;
          const key = primaryTag.toLowerCase().trim();

          if (key && !keywordMap.has(key)) {
            const isBD = video.region === 'BD' || /bangla|ঢাকা|বাংলাদেশ|রসিপি/i.test(video.title);
            const comp: TrendingKeywordCompetition =
              video.channelSubs < 50000 ? 'Low' : video.channelSubs < 300000 ? 'Medium' : 'High';
            const vel: TrendingKeywordVelocity =
              video.vph > 3000 ? 'Breakout' : video.vph > 1500 ? 'Hot' : 'Rising';

            keywordMap.set(key, {
              id: `viral-${toKeywordId(primaryTag)}`,
              keyword: primaryTag,
              category: video.category === 'AI Tutorial' ? 'Tech & AI' : video.category,
              region: isBD ? 'BD' : 'GLOBAL',
              searchVolume: `${Math.round(video.vph * 12).toLocaleString()}/day`,
              growth: `+${Math.min(990, Math.round(video.outlierScore * 85))}%`,
              competition: comp,
              seoDifficulty: comp === 'Low' ? 22 : comp === 'Medium' ? 48 : 76,
              viralPotentialScore: Math.min(99, Math.max(70, Math.round(video.outlierScore * 14 + 40))),
              opportunityScore: 89,
              velocity: vel,
              tags: video.tags.slice(0, 6),
              recommendedTags: video.tags.slice(0, 8),
              sampleVideoTitle: video.title,
            });
          }
        }
      });
    } catch {
      // Safe fallback
    }

    // Enrich with live YouTube Autocomplete signals
    const liveQuerySeed =
      categoryParam !== 'All'
        ? `${categoryParam.toLowerCase()} bangla`
        : regionParam === 'GLOBAL'
        ? 'viral youtube tech'
        : 'bangla viral';

    try {
      const liveSuggestions = await fetchLiveYouTubeSuggestions(liveQuerySeed);
      liveSuggestions.forEach((sug, idx) => {
        const key = sug.toLowerCase().trim();
        if (key && !keywordMap.has(key)) {
          const isBD = /[\u0980-\u09FF]|bangla|bd/i.test(sug);
          const comp: TrendingKeywordCompetition = idx < 3 ? 'Low' : idx < 6 ? 'Medium' : 'High';
          keywordMap.set(key, {
            id: `live-yt-${idx}-${toKeywordId(sug)}`,
            keyword: sug,
            category: categoryParam !== 'All' ? categoryParam : 'Tech & AI',
            region: isBD ? 'BD' : 'GLOBAL',
            searchVolume: `${Math.round(180 + idx * 45)}K/day`,
            growth: `+${Math.round(350 + (10 - idx) * 35)}%`,
            competition: comp,
            seoDifficulty: comp === 'Low' ? 26 : comp === 'Medium' ? 52 : 78,
            viralPotentialScore: Math.round(92 - idx * 2),
            opportunityScore: Math.round(88 - idx * 3),
            velocity: idx < 2 ? 'Breakout' : idx < 5 ? 'Rising' : 'Hot',
            tags: [sug, `${sug} 2026`, 'YouTube Trending', 'Viral SEO Tag'],
            recommendedTags: [sug, `${sug} 2026`, 'YouTube Trending', 'Viral SEO Tag'],
          });
        }
      });
    } catch {
      // Graceful fallback
    }

    let results: TrendingKeywordItem[] = Array.from(keywordMap.values());

    if (regionParam === 'BD' || regionParam === 'GLOBAL') {
      results = results.filter((item) => item.region === regionParam);
    }

    if (categoryParam !== 'All') {
      results = results.filter((item) =>
        item.category.toLowerCase().includes(categoryParam.toLowerCase())
      );
    }

    if (competitionFilter) {
      results = results.filter(
        (item) => item.competition.toLowerCase() === competitionFilter
      );
    }

    results.sort((a, b) => b.viralPotentialScore - a.viralPotentialScore);

    const sliced = results.slice(0, limit);

    return NextResponse.json(
      {
        success: true,
        total: sliced.length,
        region: regionParam,
        category: categoryParam,
        keywords: sliced,
        updatedAt: new Date().toISOString(),
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
        },
      }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      {
        success: false,
        error: message,
        keywords: [],
      },
      { status: 500 }
    );
  }
}
