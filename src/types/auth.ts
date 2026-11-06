export type SubscriptionPlan = 'Trial (7 Days)' | 'Monthly Pro' | 'Yearly VIP' | string;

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
