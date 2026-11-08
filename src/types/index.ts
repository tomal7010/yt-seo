// ==========================================
// Authentication & Subscription Types
// ==========================================

export type SubscriptionPlan = 'Trial (7 Days)' | 'Monthly Pro' | 'Yearly VIP' | 'VIP' | string;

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
