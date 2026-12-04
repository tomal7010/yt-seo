import { NextRequest } from 'next/server';
import crypto from 'node:crypto';
import { getTokensCollection } from '@/lib/mongodb';

export interface SessionPayload {
  uid: string;
  user: string;
  plan: string;
  role: string;
  tokenHash: string;
  maskedToken: string;
  iat: number;
  exp: number;
  expiresAt: string;
  daysRemaining: number;
}

export interface AuthenticatedUser {
  authenticated: boolean;
  userId?: string;
  userName?: string;
  token?: string;
  error?: string;
}

function getSessionSecret(): string {
  return process.env.SESSION_SECRET || 'bbt_vidiq_default_secret_hmac_2026';
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token.trim().toUpperCase()).digest('hex');
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Validates cryptographically signed HMAC session proof.
 */
export function verifySessionProof(sessionProof: string): {
  valid: boolean;
  payload?: SessionPayload;
  error?: string;
} {
  if (!sessionProof || typeof sessionProof !== 'string') {
    return { valid: false, error: 'Session proof missing' };
  }

  const parts = sessionProof.split('.');
  if (parts.length !== 3) {
    return { valid: false, error: 'Malformed session proof structure' };
  }

  const [header, payloadB64, signature] = parts;
  const expectedSignature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(`${header}.${payloadB64}`)
    .digest('base64url');

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSignature);

  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false, error: 'Session proof signature mismatch' };
  }

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as SessionPayload;
    if (Date.now() > payload.exp) {
      return { valid: false, error: 'Session has expired' };
    }
    return { valid: true, payload };
  } catch {
    return { valid: false, error: 'Failed to decode session payload' };
  }
}

/**
 * Authenticates incoming Next.js API route request against:
 * 1. Cryptographic HMAC session proof header or Bearer token
 * 2. MongoDB Atlas access token lookup
 * Returns authenticated user ID or error.
 */
export async function authenticateServerRequest(req: NextRequest): Promise<AuthenticatedUser> {
  const authHeader = req.headers.get('authorization') || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : authHeader.trim();
  const sessionProofHeader = req.headers.get('x-session-proof')?.trim() || '';
  const authTokenHeader = req.headers.get('x-auth-token')?.trim() || '';
  const userUidHeader = req.headers.get('x-user-uid')?.trim() || '';

  const candidateProof =
    (bearerToken.includes('.') ? bearerToken : '') ||
    sessionProofHeader ||
    req.cookies.get('sessionProof')?.value?.trim() ||
    '';

  // 1. Verify via cryptographic Session Proof
  if (candidateProof) {
    const proofResult = verifySessionProof(candidateProof);
    if (proofResult.valid && proofResult.payload?.uid) {
      return {
        authenticated: true,
        userId: proofResult.payload.uid,
        userName: proofResult.payload.user,
      };
    }
  }

  // 2. Verify via raw Access Token
  const rawToken =
    (!bearerToken.includes('.') ? bearerToken : '') ||
    authTokenHeader ||
    req.cookies.get('token')?.value?.trim() ||
    '';

  if (rawToken) {
    try {
      const tokensCollection = await getTokensCollection();
      const trimmed = rawToken.trim();
      const upper = trimmed.toUpperCase();
      const exactCandidates = trimmed === upper ? [trimmed] : [trimmed, upper];
      const tokenProjection = { _id: 1, token: 1, userName: 1, user: 1, active: 1, expiresAt: 1 };

      let tokenDoc = await tokensCollection.findOne(
        { token: { $in: exactCandidates } },
        { projection: tokenProjection }
      );

      if (!tokenDoc) {
        tokenDoc = await tokensCollection.findOne(
          { token: { $regex: new RegExp(`^${escapeRegex(trimmed)}$`, 'i') } },
          { projection: tokenProjection }
        );
      }

      if (tokenDoc && tokenDoc.active === true) {
        const isNotExpired = new Date(tokenDoc.expiresAt) > new Date();
        if (isNotExpired) {
          const uid = hashToken(tokenDoc.token);
          return {
            authenticated: true,
            userId: uid,
            userName: tokenDoc.userName || tokenDoc.user || 'Subscriber',
            token: tokenDoc.token,
          };
        }
      }
    } catch (err) {
      console.error('[authenticateServerRequest] MongoDB token query error:', err);
    }
  }

  // 3. Fallback: If userUidHeader is provided, check if valid session cookie exists
  if (userUidHeader) {
    const cookieProof = req.cookies.get('vidiq_token_auth_session')?.value?.trim();
    if (cookieProof) {
      try {
        const parsed = JSON.parse(decodeURIComponent(cookieProof));
        if (parsed?.uid === userUidHeader && parsed?.sessionProof) {
          const proofResult = verifySessionProof(parsed.sessionProof);
          if (proofResult.valid && proofResult.payload?.uid === userUidHeader) {
            return {
              authenticated: true,
              userId: userUidHeader,
              userName: proofResult.payload.user,
            };
          }
        }
      } catch {
        // Ignore JSON decode error
      }
    }
  }

  return {
    authenticated: false,
    error: 'অননুমোদিত অ্যাক্সেস। অনুগ্রহ করে সক্রিয় সাবস্ক্রিপশন টোকেন দিয়ে লগইন করুন। (Unauthorized: Valid subscription token required)',
  };
}
