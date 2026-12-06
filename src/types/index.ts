// ==========================================
// Authentication & Subscription Types
// ==========================================

export type SubscriptionPlan = 'Trial (7 Days)' | 'Monthly Pro' | 'Yearly VIP' | 'VIP' | string;

export type ApiKeyType = 'SHARED' | 'DEDICATED';

export interface AssignedApiSummary {
  id: string;
  name: string;
}

export interface UserAssignedApisResult {
  hasYoutubeAccess: boolean;
  hasGeminiAccess: boolean;
  activeCount?: number;
  assignedApis: AssignedApiSummary[];
  allowedApis?: string[];
  userId?: string;
  userName?: string;
  plan?: string;
}

export interface AssignedServiceInfo {
  provider: string;
  label: string;
  keyType: ApiKeyType | string;
  isActive: boolean;
  apiKeyPreview?: string;
  quotaNote?: string;
}

export interface AuthSessionUser {
  user: string;
  plan: SubscriptionPlan;
  expiresAt: string;
  daysRemaining: number;
  token: string;
  maskedToken: string;
  active: boolean;
  loginAt: string;
  uid: string;
  sessionProof: string;
  sessionSignature?: string;
  role?: string;
  hasYoutubeAccess?: boolean;
  hasGeminiAccess?: boolean;
  assignedApis?: AssignedApiSummary[];
  allowedApis?: string[];
  assignedServices?: AssignedServiceInfo[];
}

export interface AuthValidationResult {
  valid: boolean;
  user?: AuthSessionUser;
  error?: string;
  expired?: boolean;
  message?: string;
  plan?: string;
  expiresAt?: string;
  daysRemaining?: number;
  sessionSignature?: string;
  sessionProof?: string;
  hasYoutubeAccess?: boolean;
  hasGeminiAccess?: boolean;
  assignedApis?: AssignedApiSummary[];
  allowedApis?: string[];
  assignedServices?: AssignedServiceInfo[];
}

export interface HashedTokenEntry {
  hash: string;
  user: string;
  plan: SubscriptionPlan;
  expiresAt: string;
  active: boolean;
  role?: string;
  maskedToken: string;
}

export interface AuthContextType {
  isAuthenticated: boolean;
  user: AuthSessionUser | null;
  loading: boolean;
  expiredNotice: string | null;
  loginWithToken: (secretToken: string) => Promise<{ success: boolean; error?: string; expired?: boolean }>;
  logout: (reason?: string) => void;
  clearExpiredNotice: () => void;
  reverifySession: () => Promise<boolean>;
}

export interface SubscriptionCtaConfig {
  buttonText: string;
  badgeText: string;
  subText?: string;
  ctaLink?: string;
  whatsappNumber: string;
  whatsappUrl?: string;
  telegramUsername: string;
  telegramUrl?: string;
  bkashNumber: string;
  paymentInstructions?: string;
  modalDescription?: string;
  cardButtonText?: string;
}

export interface PlanDetails {
  id: string;
  name: SubscriptionPlan;
  badge: string;
  priceBDT: string;
  priceUSD: string;
  period: string;
  days?: number;
  order?: number;
  features: string[];
  popular?: boolean;
  active?: boolean;
  contactUrl?: string;
  ctaLink?: string;
  telegramUrl?: string;
  telegramUsername?: string;
  buttonText?: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

// ==========================================
// Video & Analytics Types
// ==========================================

export interface VphHistoryItem {
  hour: string;
  vph: number;
}

export interface RawVideoItem {
  id: string;
  title: string;
  channelName: string;
  channelSubs: number;
  channelAvgViews: number;
  views: number;
  vph: number;
  likes: number;
  comments: number;
  publishedAt: string;
  duration: string;
  isShort: boolean;
  category: string;
  region: string;
  thumbnail: string;
  tags: string[];
  vphHistory: VphHistoryItem[];
  embedUrl?: string;
  description?: string;
  channelId?: string;
  youtubeVideoId?: string;
  outlierScore?: number;
  engagementRate?: number;
  viewsPerSub?: number;
}

export interface VideoItem extends RawVideoItem {
  outlierScore: number;
  engagementRate: number;
  viewsPerSub: number;
}

export interface KpiStats {
  avgVph: number;
  maxOutlier: number;
  totalViews: number;
  topEngagement: number;
}

export type TimeframeFilter = 'ALL' | '24H' | '7D' | '30D';
export type MaxSubsFilter = 'ALL' | 'UNDER_10K' | 'UNDER_50K' | 'UNDER_100K';
export type VideoTypeFilter = 'ALL' | 'LONG' | 'SHORTS';
export type SortByFilter = 'VIEWS' | 'VPH' | 'OUTLIER' | 'ENGAGEMENT' | 'RECENT';
export type ViewMode = 'GRID' | 'TABLE';

export interface QuickTopic {
  label: string;
  value: string;
}

// ==========================================
// Live Trending Keywords Radar Types
// ==========================================

export type TrendingKeywordRegion = 'BD' | 'GLOBAL';
export type TrendingKeywordRegionFilter = 'ALL' | 'BD' | 'GLOBAL';
export type TrendingKeywordCompetition = 'Low' | 'Medium' | 'High';
export type TrendingKeywordVelocity = 'Breakout' | 'Rising' | 'Hot';

export type TrendingKeywordCategory =
  | 'All'
  | 'Tech & AI'
  | 'Gaming'
  | 'Vlog & Lifestyle'
  | 'News & Current Affairs'
  | 'Entertainment'
  | 'Education'
  | 'Shorts';

export interface KeywordSeoMetrics {
  keyword: string;
  category: string;
  region: TrendingKeywordRegion;
  searchVolume: string; // e.g. "185K/mo"
  growth: string;       // e.g. "+380%"
  competition: TrendingKeywordCompetition;
  seoDifficulty: number; // 1-100 (lower means easier to rank)
  viralPotentialScore: number; // 1-100
  opportunityScore: number; // 1-100
  velocity: TrendingKeywordVelocity;
  recommendedTags: string[]; // 10-15 high-ranking copyable tags
}

export interface TrendingKeywordItem {
  id: string;
  keyword: string;
  category: string;
  region: TrendingKeywordRegion;
  searchVolume: string; // e.g. "245K/day"
  growth: string;       // e.g. "+420%"
  competition: TrendingKeywordCompetition;
  seoDifficulty?: number; // 1-100
  viralPotentialScore: number; // 1-100
  opportunityScore?: number; // 1-100
  velocity: TrendingKeywordVelocity;
  tags?: string[];
  recommendedTags?: string[];
  sampleVideoTitle?: string;
  monthlySearches?: number;
}

export interface KeywordResearchApiResponse {
  success: boolean;
  total: number;
  region: TrendingKeywordRegionFilter;
  category: string;
  searchedKeyword?: string;
  overview?: KeywordSeoMetrics;
  keywords: TrendingKeywordItem[];
  updatedAt: string;
}

// ==========================================
// AI Content Studio Types
// ==========================================
export * from './aiContent';

// ==========================================
// Movie Hub Types
// ==========================================
export * from './movie';

// ==========================================
// Ads Management Types
// ==========================================
export * from './ad';



