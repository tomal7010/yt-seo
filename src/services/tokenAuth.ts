import type {
  TokenEntry,
  TokenDatabase,
  AuthSessionUser,
  AuthValidationResult,
} from '../types/auth';

export const SESSION_STORAGE_KEY = 'vidiq_token_auth_session';

export const DEFAULT_TOKENS: TokenEntry[] = [
  { token: 'ACCESS-2026-001', user: 'User 1', active: true },
  { token: 'VIP-TOKEN-999', user: 'User 2', active: true },
  { token: 'CREATOR-PRO-2026', user: 'Pro Creator', active: true },
  { token: 'INACTIVE-TEST-000', user: 'Inactive Account', active: false },
];

/**
 * Loads tokens from public/tokens.json with cache-busting.
 * Falls back to DEFAULT_TOKENS if the fetch fails or is unreachable.
 */
export async function loadTokenDatabase(): Promise<TokenEntry[]> {
  try {
    const res = await fetch(`/tokens.json?t=${Date.now()}`);
    if (res.ok) {
      const data = (await res.json()) as TokenDatabase;
      if (data && Array.isArray(data.tokens) && data.tokens.length > 0) {
        return data.tokens;
      }
    }
  } catch {
    // Fallback to internal token registry
  }
  return DEFAULT_TOKENS;
}

/**
 * Validates a provided secret token against a token database list.
 */
export function validateToken(
  rawInput: string,
  tokens: TokenEntry[]
): AuthValidationResult {
  const sanitized = (rawInput || '').trim();
  if (!sanitized) {
    return {
      valid: false,
      error: 'অনুগ্রহ করে অ্যাক্সেস টোকেন লিখুন। (Access token is required)',
    };
  }

  const matched = tokens.find(
    (t) => t.token.trim().toUpperCase() === sanitized.toUpperCase()
  );

  if (!matched) {
    return {
      valid: false,
      error:
        'অকার্যকর অ্যাক্সেস টোকেন! অনুগ্রহ করে সঠিক সিক্রেট টোকেন প্রদান করুন।',
    };
  }

  if (!matched.active) {
    return {
      valid: false,
      error:
        'এই টোকেনটি বর্তমানে নিষ্ক্রিয় (Inactive/Revoked)। অ্যাডমিনের সাথে যোগাযোগ করুন।',
    };
  }

  const sessionUser: AuthSessionUser = {
    token: matched.token,
    user: matched.user,
    active: matched.active,
    loginAt: new Date().toISOString(),
    uid: matched.token,
  };

  return {
    valid: true,
    user: sessionUser,
  };
}

/**
 * Retrieves the currently persisted user session from storage.
 */
export function getStoredSession(): AuthSessionUser | null {
  try {
    const raw =
      localStorage.getItem(SESSION_STORAGE_KEY) ||
      sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSessionUser;
    if (parsed && parsed.token && parsed.active) {
      return parsed;
    }
  } catch {
    // Ignore invalid JSON in storage
  }
  return null;
}

/**
 * Stores the authenticated session in both localStorage and sessionStorage.
 */
export function persistSession(session: AuthSessionUser): void {
  try {
    const serialized = JSON.stringify(session);
    localStorage.setItem(SESSION_STORAGE_KEY, serialized);
    sessionStorage.setItem(SESSION_STORAGE_KEY, serialized);
  } catch {
    // Storage access may be restricted in sandboxed environments
  }
}

/**
 * Clears the session from browser storage.
 */
export function clearStoredSession(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
