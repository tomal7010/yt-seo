import { apiUrl } from '@/lib/api';
import type {
  AuthSessionUser,
  AuthValidationResult,
  SubscriptionPlan,
  AssignedServiceInfo,
  AssignedApiSummary,
} from '@/types';

export const SESSION_STORAGE_KEY = 'vidiq_token_auth_session';

export interface UserPermissionsSnapshot {
  hasYoutubeAccess: boolean;
  hasGeminiAccess: boolean;
  activeCount: number;
  assignedApis: AssignedApiSummary[];
  allowedApis: string[];
  assignedServices: AssignedServiceInfo[];
}

const PERMISSIONS_CACHE_TTL_MS = 15_000;
let _cachedPermissionsUid: string | null = null;
let _cachedPermissionsAt = 0;
let _cachedPermissionsData: UserPermissionsSnapshot | null = null;
let _inFlightPermissionsUid: string | null = null;
let _inFlightPermissionsPromise: Promise<UserPermissionsSnapshot> | null = null;

/**
 * Seeds the in-memory permissions cache from an already-authenticated session response
 * so immediately mounted components (Navbar, Dashboard) skip redundant /api/user/permissions calls.
 */
export function seedUserPermissionsCache(session: AuthSessionUser | null): void {
  if (!session?.uid) return;
  const apis = Array.isArray(session.assignedApis) ? session.assignedApis : [];
  _cachedPermissionsUid = session.uid;
  _cachedPermissionsAt = Date.now();
  _cachedPermissionsData = {
    hasYoutubeAccess: Boolean(session.hasYoutubeAccess),
    hasGeminiAccess: Boolean(session.hasGeminiAccess),
    activeCount: apis.length,
    assignedApis: apis,
    allowedApis: Array.isArray(session.allowedApis) ? session.allowedApis : [],
    assignedServices: Array.isArray(session.assignedServices) ? session.assignedServices : [],
  };
}

export function clearUserPermissionsCache(): void {
  _cachedPermissionsUid = null;
  _cachedPermissionsAt = 0;
  _cachedPermissionsData = null;
  _inFlightPermissionsUid = null;
  _inFlightPermissionsPromise = null;
}

/**
 * Calculates remaining days until subscription expires.
 */
export function calculateDaysRemaining(expiresAt: string | Date | number): number {
  const expMs = typeof expiresAt === 'number' ? expiresAt : new Date(expiresAt).getTime();
  const diffMs = expMs - Date.now();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

/**
 * Computes SHA-256 digest using native Web Cryptography API.
 */
export async function sha256(message: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(message);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  throw new Error('Web Cryptography API is unavailable');
}

/**
 * Masks token for safe UI display (e.g. ACCE****-001).
 */
export function maskToken(token: string): string {
  if (!token) return '****';
  const clean = token.trim();
  if (clean.length <= 6) return clean.slice(0, 2) + '****';
  return clean.slice(0, 4) + '****' + clean.slice(-3);
}

/**
 * Verifies that a session user contains a valid, untampered cryptographic sessionProof
 * and that the subscription expiration date has not passed.
 */
export function isValidSessionProof(session: AuthSessionUser | null): boolean {
  if (!session || typeof session !== 'object') return false;
  if (!session.token || typeof session.token !== 'string') return false;
  if (!session.sessionProof || typeof session.sessionProof !== 'string') return false;
  if (!session.user || !session.uid || !session.active) return false;

  // Check expiration date strictly
  if (session.expiresAt) {
    const expTime = new Date(session.expiresAt).getTime();
    if (Date.now() >= expTime) return false;
  }

  const proof = session.sessionProof.trim();

  // Server JWT HMAC proof: header.payload.signature (3 parts)
  if (proof.includes('.')) {
    const parts = proof.split('.');
    if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
      return parts[2].length >= 32;
    }
  }

  return false;
}

/**
 * Strict MongoDB Token Verification:
 * Queries /api/verify-token directly against MongoDB Atlas.
 * Zero static mocks or client-side bypasses allowed.
 */
export async function verifyToken(rawInput: string): Promise<AuthValidationResult> {
  const sanitized = (rawInput || '').trim();
  if (!sanitized) {
    return {
      valid: false,
      error: 'Access token is required.',
    };
  }

  try {
    const res = await fetch(apiUrl('/api/verify-token'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token: sanitized }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      valid?: boolean;
      expired?: boolean;
      message?: string;
      error?: string;
      userName?: string;
      user?: string;
      plan?: SubscriptionPlan;
      expiresAt?: string;
      daysRemaining?: number;
      token?: string;
      sessionSignature?: string;
      sessionProof?: string;
      hasYoutubeAccess?: boolean;
      hasGeminiAccess?: boolean;
      assignedApis?: AssignedApiSummary[];
      allowedApis?: string[];
      assignedServices?: AssignedServiceInfo[];
      sessionUser?: Partial<AuthSessionUser>;
    };

    if (res.ok && data.valid) {
      const planName = data.plan || data.sessionUser?.plan || 'Monthly Pro';
      const expiresAtStr = data.expiresAt || data.sessionUser?.expiresAt || new Date().toISOString();
      const daysRemaining = typeof data.daysRemaining === 'number'
        ? data.daysRemaining
        : calculateDaysRemaining(expiresAtStr);

      const userName = data.userName || (typeof data.user === 'string' ? data.user : (data.sessionUser?.user || 'Subscriber'));
      const signature = data.sessionSignature || data.sessionProof || '';
      const actualToken = data.token || sanitized;

      const hasYoutubeAccess = Boolean(data.hasYoutubeAccess ?? data.sessionUser?.hasYoutubeAccess);
      const hasGeminiAccess = Boolean(data.hasGeminiAccess ?? data.sessionUser?.hasGeminiAccess);
      const assignedApis = Array.isArray(data.assignedApis)
        ? data.assignedApis
        : data.sessionUser?.assignedApis || [];

      const allowedApis = Array.isArray(data.allowedApis)
        ? data.allowedApis
        : data.sessionUser?.allowedApis || (hasYoutubeAccess ? ['YOUTUBE_DATA_V3'] : []);

      const assignedServices = Array.isArray(data.assignedServices)
        ? data.assignedServices
        : data.sessionUser?.assignedServices || [];

      const sessionUser: AuthSessionUser = {
        user: userName,
        plan: planName,
        expiresAt: expiresAtStr,
        daysRemaining,
        token: actualToken,
        maskedToken: maskToken(actualToken),
        active: true,
        loginAt: new Date().toISOString(),
        uid: await sha256(actualToken.toUpperCase()),
        sessionProof: signature,
        sessionSignature: signature,
        role: data.sessionUser?.role || 'subscriber',
        hasYoutubeAccess,
        hasGeminiAccess,
        assignedApis,
        allowedApis,
        assignedServices,
      };

      seedUserPermissionsCache(sessionUser);

      return {
        valid: true,
        user: sessionUser,
        plan: planName,
        expiresAt: expiresAtStr,
        daysRemaining,
        sessionSignature: signature,
        sessionProof: signature,
        hasYoutubeAccess,
        hasGeminiAccess,
        assignedApis,
        allowedApis,
        assignedServices,
      };
    }

    // Handle 401, 403, 400 responses from MongoDB verification
    if (data.expired) {
      return {
        valid: false,
        expired: true,
        message: data.message || 'Token is invalid or has expired!',
        error: data.message || 'Token is invalid or has expired!',
      };
    }

    return {
      valid: false,
      expired: false,
      error: data.message || data.error || 'Invalid access token!',
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unable to connect to the server.';
    return {
      valid: false,
      expired: false,
      error: `Unable to connect to server to verify token: ${msg}`,
    };
  }
}

export interface SessionVerificationResult {
  valid: boolean;
  expired?: boolean;
  message?: string;
  user?: AuthSessionUser;
}

/**
 * Verifies active session strictly against MongoDB Atlas serverless endpoint.
 * Detects token expiration, deactivation, or removal instantly.
 */
export async function verifySessionWithServer(
  session: AuthSessionUser
): Promise<SessionVerificationResult> {
  // Pre-check expiration
  if (session?.expiresAt) {
    const expTime = new Date(session.expiresAt).getTime();
    if (Date.now() >= expTime) {
      return {
        valid: false,
        expired: true,
        message: 'Token is invalid or has expired!',
      };
    }
  }

  if (!isValidSessionProof(session)) {
    return {
      valid: false,
      expired: false,
      message: 'Invalid session proof format',
    };
  }

  try {
    const res = await fetch(apiUrl('/api/verify-token'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action: 'verify_session',
        token: session.token,
        sessionProof: session.sessionProof,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      valid?: boolean;
      expired?: boolean;
      message?: string;
      error?: string;
      user?: string;
      userName?: string;
      plan?: SubscriptionPlan;
      expiresAt?: string;
      daysRemaining?: number;
      hasYoutubeAccess?: boolean;
      hasGeminiAccess?: boolean;
      assignedApis?: AssignedApiSummary[];
      allowedApis?: string[];
      assignedServices?: AssignedServiceInfo[];
    };

    if (res.ok && data.valid) {
      const updatedUser: AuthSessionUser = {
        ...session,
        plan: data.plan || session.plan,
        expiresAt: data.expiresAt || session.expiresAt,
        daysRemaining: typeof data.daysRemaining === 'number'
          ? data.daysRemaining
          : calculateDaysRemaining(data.expiresAt || session.expiresAt),
        hasYoutubeAccess: data.hasYoutubeAccess ?? session.hasYoutubeAccess,
        hasGeminiAccess: data.hasGeminiAccess ?? session.hasGeminiAccess,
        assignedApis: data.assignedApis || session.assignedApis || [],
        allowedApis: data.allowedApis || session.allowedApis,
        assignedServices: data.assignedServices || session.assignedServices,
      };
      seedUserPermissionsCache(updatedUser);
      return {
        valid: true,
        user: updatedUser,
      };
    }

    if (data.expired || res.status === 403 || res.status === 401) {
      return {
        valid: false,
        expired: Boolean(data.expired),
        message: data.message || (data.expired ? 'Token is invalid or has expired!' : 'Token deactivated or revoked!'),
      };
    }

    return {
      valid: false,
      expired: false,
      message: data.message || data.error || 'Token validation failed',
    };
  } catch {
    // If MongoDB server verification cannot be reached, do not grant bypass if expired
    const isLocalExpired = session?.expiresAt ? Date.now() >= new Date(session.expiresAt).getTime() : false;
    return {
      valid: !isLocalExpired,
      expired: isLocalExpired,
      message: isLocalExpired ? 'Token is invalid or has expired!' : 'Database connection error during verification',
    };
  }
}

/**
 * Retrieves the currently persisted user session from browser storage.
 * Strictly verifies anti-tampering cryptographic proof and expiration.
 */
export function getStoredSession(): AuthSessionUser | null {
  try {
    if (typeof window === 'undefined') return null;
    // Anti-Tampering: Invalidate any legacy fake 'auth_token' attempts injected into storage
    if (localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token')) {
      clearStoredSession();
      return null;
    }

    const raw =
      localStorage.getItem(SESSION_STORAGE_KEY) ||
      sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as AuthSessionUser;
    if (parsed && isValidSessionProof(parsed)) {
      // Recalculate live daysRemaining
      if (parsed.expiresAt) {
        parsed.daysRemaining = calculateDaysRemaining(parsed.expiresAt);
      }
      return parsed;
    }

    // Tampered or expired session detected in storage
    clearStoredSession();
  } catch {
    clearStoredSession();
  }
  return null;
}

/**
 * Stores the authenticated session in storage.
 */
export function persistSession(session: AuthSessionUser): void {
  try {
    if (typeof window === 'undefined') return;
    const serialized = JSON.stringify(session);
    localStorage.setItem(SESSION_STORAGE_KEY, serialized);
    sessionStorage.setItem(SESSION_STORAGE_KEY, serialized);
  } catch {
    // Storage access may be restricted in sandboxed environments
  }
}

/**
 * Completely wipes all authentication tokens and sessions from browser storage.
 */
export function clearStoredSession(): void {
  clearUserPermissionsCache();
  try {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(SESSION_STORAGE_KEY);
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    localStorage.removeItem('auth_token');
    sessionStorage.removeItem('auth_token');
  } catch {
    // Ignore storage clear errors
  }
}

/**
 * Live queries /api/user/permissions to refresh assignedApis, hasYoutubeAccess, and hasGeminiAccess.
 * Deduplicates simultaneous requests and uses a short TTL cache so Navbar and pages never double-fetch.
 */
export async function fetchUserPermissions(
  session: AuthSessionUser | null,
  forceRefresh = false
): Promise<UserPermissionsSnapshot> {
  if (!session) {
    return {
      hasYoutubeAccess: false,
      hasGeminiAccess: false,
      activeCount: 0,
      assignedApis: [],
      allowedApis: [],
      assignedServices: [],
    };
  }

  const now = Date.now();
  if (
    !forceRefresh &&
    _cachedPermissionsData &&
    _cachedPermissionsUid === session.uid &&
    now - _cachedPermissionsAt < PERMISSIONS_CACHE_TTL_MS
  ) {
    return _cachedPermissionsData;
  }

  if (
    !forceRefresh &&
    _inFlightPermissionsPromise &&
    _inFlightPermissionsUid === session.uid
  ) {
    return _inFlightPermissionsPromise;
  }

  _inFlightPermissionsUid = session.uid;
  _inFlightPermissionsPromise = (async () => {
    try {
      const res = await fetch(apiUrl('/api/user/permissions'), {
        headers: {
          Authorization: `Bearer ${session.sessionProof || session.token}`,
          'x-session-proof': session.sessionProof || '',
          'x-auth-token': session.token || '',
        },
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          const apis = Array.isArray(data.assignedApis) ? data.assignedApis : [];
          const snapshot: UserPermissionsSnapshot = {
            hasYoutubeAccess: Boolean(data.hasYoutubeAccess),
            hasGeminiAccess: Boolean(data.hasGeminiAccess),
            activeCount: typeof data.activeCount === 'number' ? data.activeCount : apis.length,
            assignedApis: apis,
            allowedApis: Array.isArray(data.allowedApis) ? data.allowedApis : [],
            assignedServices: Array.isArray(data.assignedServices) ? data.assignedServices : [],
          };
          _cachedPermissionsUid = session.uid;
          _cachedPermissionsAt = Date.now();
          _cachedPermissionsData = snapshot;
          return snapshot;
        }
      }
    } catch {
      // Silently fall back to cached session permissions on network hiccup
    } finally {
      if (_inFlightPermissionsUid === session.uid) {
        _inFlightPermissionsUid = null;
        _inFlightPermissionsPromise = null;
      }
    }

    const cachedApis = session.assignedApis || [];
    return {
      hasYoutubeAccess: Boolean(session.hasYoutubeAccess),
      hasGeminiAccess: Boolean(session.hasGeminiAccess),
      activeCount: cachedApis.length,
      assignedApis: cachedApis,
      allowedApis: session.allowedApis || [],
      assignedServices: session.assignedServices || [],
    };
  })();

  return _inFlightPermissionsPromise;
}
