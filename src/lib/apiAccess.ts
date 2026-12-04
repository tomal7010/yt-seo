import { NextRequest } from 'next/server';
import { ObjectId } from 'mongodb';
import { headers as nextHeaders, cookies as nextCookies } from 'next/headers';
import {
  getTokensCollection,
  getApiIntegrationsCollection,
  getUserApiAssignmentsCollection,
  getUserApiAccessCollection,
  type TokenDocument,
  type ApiIntegrationDocument,
  type UserApiAccessDocument,
} from './mongodb';
import { verifySessionProof, hashToken } from './serverAuth';
import type { AssignedApiSummary, UserAssignedApisResult, AssignedServiceInfo } from '@/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export interface ActiveAssignedApi {
  id: string;
  name: string;
  apiKey: string;
  maxUsers?: number;
  isActive: boolean;
  keyType?: string;
  quotaNote?: string;
}

export interface ResolvedApiKeyResult {
  authorized: boolean;
  apiKey?: string;
  name?: string;
  id?: string;
  userId?: string;
  userName?: string;
  error?: string;
  status?: number;
}

export interface AuthorizedApiResult extends ResolvedApiKeyResult {
  provider: string;
  label?: string;
  keyType?: string;
}

export interface UserAllowedApisResult {
  hasYoutubeAccess: boolean;
  hasGeminiAccess: boolean;
  allowedApis: string[];
  assignedApis: AssignedApiSummary[];
  assignedServices: AssignedServiceInfo[];
  userId?: string;
  userName?: string;
  plan?: string;
}

export const ACCESS_DENIED_ERROR_MESSAGE =
  'আপনার অ্যাকাউন্টে এই API-এর অ্যাক্সেস দেওয়া হয়নি। অ্যাক্সেস নিতে এডমিনের সাথে যোগাযোগ করুন।';

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const TOKEN_PROJECTION = {
  _id: 1,
  token: 1,
  tokenHash: 1,
  userName: 1,
  user: 1,
  plan: 1,
  active: 1,
  expiresAt: 1,
  allowedApis: 1,
} as const;

const ACCESS_RECORD_PROJECTION = {
  _id: 1,
  userId: 1,
  apiIntegrationId: 1,
  apiKeyId: 1,
  name: 1,
  provider: 1,
  apiIntegration: 1,
} as const;

const INTEGRATION_PROJECTION = {
  _id: 1,
  id: 1,
  name: 1,
  label: 1,
  provider: 1,
  apiKey: 1,
  keyType: 1,
  maxUsers: 1,
  isActive: 1,
  quotaNote: 1,
} as const;

export async function findTokenByRaw(
  rawToken: string
): Promise<TokenDocument | null> {
  const trimmed = rawToken.trim();
  if (!trimmed) return null;

  const tokensCol = await getTokensCollection();
  const upper = trimmed.toUpperCase();
  const exactCandidates = trimmed === upper ? [trimmed] : [trimmed, upper];

  const exactDoc = await tokensCol.findOne(
    { token: { $in: exactCandidates } },
    { projection: TOKEN_PROJECTION }
  );
  if (exactDoc) return exactDoc;

  return await tokensCol.findOne(
    { token: { $regex: new RegExp(`^${escapeRegex(trimmed)}$`, 'i') } },
    { projection: TOKEN_PROJECTION }
  );
}

export function backfillTokenHash(doc: TokenDocument, computedHash?: string): void {
  if (!doc?.token || doc.tokenHash) return;
  const targetHash = computedHash || hashToken(doc.token);
  void getTokensCollection()
    .then((col) =>
      col.updateOne(
        { token: doc.token, tokenHash: { $exists: false } },
        { $set: { tokenHash: targetHash } }
      )
    )
    .catch(() => {});
}

export async function findTokenByHash(
  tokenHash: string
): Promise<TokenDocument | null> {
  const cleanHash = tokenHash.trim();
  if (!cleanHash) return null;

  const tokensCol = await getTokensCollection();
  const indexedDoc = await tokensCol.findOne(
    { tokenHash: cleanHash },
    { projection: TOKEN_PROJECTION }
  );
  if (indexedDoc) return indexedDoc;

  // Fallback for legacy documents that do not have tokenHash persisted yet
  const allTokens = await tokensCol
    .find({}, { projection: TOKEN_PROJECTION })
    .toArray();
  const matched =
    allTokens.find(
      (t) => hashToken(t.token) === cleanHash || t._id?.toString() === cleanHash
    ) || null;

  if (matched) {
    backfillTokenHash(matched);
  }

  return matched;
}

/**
 * Resolves a TokenDocument from diverse authentication contexts:
 * - NextRequest / Request headers and cookies
 * - User ID, Token string, or Token SHA-256 Hash
 * - Implicit Next.js App Router headers() / cookies()
 */
export async function resolveUserDocument(
  reqOrUser?: NextRequest | Request | string | TokenDocument
): Promise<TokenDocument | null> {
  if (!reqOrUser && reqOrUser !== '') {
    // Attempt implicit extraction from Next.js server headers/cookies
    try {
      const headerList = await nextHeaders();
      const cookieStore = await nextCookies();

      const authHeader = headerList.get('authorization') || '';
      const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : authHeader.trim();
      const sessionProofHeader = headerList.get('x-session-proof')?.trim() || '';
      const authTokenHeader = headerList.get('x-auth-token')?.trim() || '';

      const rawToken =
        (!bearerToken.includes('.') ? bearerToken : '') ||
        authTokenHeader ||
        cookieStore.get('token')?.value?.trim() ||
        '';

      const candidateProof =
        (bearerToken.includes('.') ? bearerToken : '') ||
        sessionProofHeader ||
        cookieStore.get('sessionProof')?.value?.trim() ||
        '';

      if (candidateProof) {
        const proofResult = verifySessionProof(candidateProof);
        if (proofResult.valid && proofResult.payload?.tokenHash) {
          if (rawToken) {
            const byRaw = await findTokenByRaw(rawToken);
            if (byRaw && hashToken(byRaw.token) === proofResult.payload.tokenHash) {
              return byRaw;
            }
          }
          return await findTokenByHash(proofResult.payload.tokenHash);
        }
      }

      if (rawToken) {
        return await findTokenByRaw(rawToken);
      }
    } catch {
      // In non-request contexts or static generation, nextHeaders() may throw
    }
    return null;
  }

  // If already a TokenDocument object
  if (typeof reqOrUser === 'object' && 'token' in reqOrUser && 'expiresAt' in reqOrUser) {
    return reqOrUser as TokenDocument;
  }

  // If passed as a Request / NextRequest
  if (typeof reqOrUser === 'object' && 'headers' in reqOrUser) {
    const req = reqOrUser as Request | NextRequest;
    const authHeader = req.headers.get('authorization') || '';
    const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : authHeader.trim();
    const sessionProofHeader = req.headers.get('x-session-proof')?.trim() || '';
    const authTokenHeader = req.headers.get('x-auth-token')?.trim() || '';
    const cookieHeader = req.headers.get('cookie') || '';

    let sessionProofCookie = '';
    let tokenCookie = '';
    if (cookieHeader) {
      const matchProof = cookieHeader.match(/(?:^|;\s*)sessionProof=([^;]+)/);
      if (matchProof) sessionProofCookie = decodeURIComponent(matchProof[1]);
      const matchToken = cookieHeader.match(/(?:^|;\s*)token=([^;]+)/);
      if (matchToken) tokenCookie = decodeURIComponent(matchToken[1]);
    }

    const rawToken =
      (!bearerToken.includes('.') ? bearerToken : '') ||
      authTokenHeader ||
      tokenCookie;

    const candidateProof =
      (bearerToken.includes('.') ? bearerToken : '') ||
      sessionProofHeader ||
      sessionProofCookie;

    if (candidateProof) {
      const proofResult = verifySessionProof(candidateProof);
      if (proofResult.valid && proofResult.payload?.tokenHash) {
        if (rawToken) {
          const byRaw = await findTokenByRaw(rawToken);
          if (byRaw && hashToken(byRaw.token) === proofResult.payload.tokenHash) {
            return byRaw;
          }
        }
        return await findTokenByHash(proofResult.payload.tokenHash);
      }
    }

    if (rawToken) {
      return await findTokenByRaw(rawToken);
    }

    return null;
  }

  // If passed as a string identifier
  if (typeof reqOrUser === 'string') {
    const trimmed = reqOrUser.trim();
    if (!trimmed) return null;

    // 1. Try match by token directly
    const byToken = await findTokenByRaw(trimmed);
    if (byToken) return byToken;

    // 2. Try match by ObjectId
    if (ObjectId.isValid(trimmed)) {
      const tokensCol = await getTokensCollection();
      const byId = await tokensCol.findOne(
        { _id: new ObjectId(trimmed) },
        { projection: TOKEN_PROJECTION }
      );
      if (byId) return byId;
    }

    // 3. Try match by Token SHA-256 Hash
    return await findTokenByHash(trimmed);
  }

  return null;
}

/**
 * Server-side Query: Join UserApiAccess with ApiIntegration where isActive === true
 * Resolves all active assigned APIs for the authenticated user from the database.
 */
export async function getActiveAssignedApisForUser(
  reqOrUser?: NextRequest | Request | string | TokenDocument
): Promise<{ userDoc: TokenDocument | null; apis: ActiveAssignedApi[] }> {
  const userDoc = await resolveUserDocument(reqOrUser);
  if (!userDoc || userDoc.active !== true) {
    return { userDoc: null, apis: [] };
  }

  const isExpired = !(new Date(userDoc.expiresAt) > new Date());
  if (isExpired) {
    return { userDoc, apis: [] };
  }

  const userStringId = userDoc._id ? userDoc._id.toString() : '';
  const userToken = userDoc.token || '';
  const userHash = userToken ? hashToken(userToken) : '';

  const userFilter = {
    $or: [
      ...(userStringId ? [{ userId: userStringId }] : []),
      ...(userToken ? [{ userId: userToken }] : []),
      ...(userHash ? [{ userId: userHash }] : []),
    ],
  };

  // Check both user_api_access and user_api_assignments collections in parallel
  const [accessCol, assignmentsCol, integrationsCol] = await Promise.all([
    getUserApiAccessCollection(),
    getUserApiAssignmentsCollection(),
    getApiIntegrationsCollection(),
  ]);

  const [accessDocs, assignmentDocs] = await Promise.all([
    accessCol
      .find(userFilter, { projection: ACCESS_RECORD_PROJECTION })
      .toArray()
      .catch(() => [] as UserApiAccessDocument[]),
    assignmentsCol
      .find(userFilter, { projection: ACCESS_RECORD_PROJECTION })
      .toArray()
      .catch(() => [] as UserApiAccessDocument[]),
  ]);

  const allAccessRecords: UserApiAccessDocument[] = [...accessDocs, ...assignmentDocs];

  const keyIds = allAccessRecords
    .map((a) => a.apiIntegrationId || a.apiKeyId)
    .filter((id): id is string => Boolean(id && typeof id === 'string'));

  const objectIds = keyIds.filter((k) => ObjectId.isValid(k)).map((k) => new ObjectId(k));

  // Query ApiIntegration only if there are referenced IDs
  const keyDocs =
    objectIds.length > 0 || keyIds.length > 0
      ? await integrationsCol
          .find(
            {
              $and: [
                {
                  $or: [
                    ...(objectIds.length > 0 ? [{ _id: { $in: objectIds } }] : []),
                    ...(keyIds.length > 0 ? [{ id: { $in: keyIds } }] : []),
                  ],
                },
                { isActive: { $ne: false } },
                { apiKey: { $exists: true, $ne: '' } },
              ],
            },
            { projection: INTEGRATION_PROJECTION }
          )
          .toArray()
      : [];

  const keyMap = new Map<string, ApiIntegrationDocument>();
  for (const kd of keyDocs) {
    if (kd._id) keyMap.set(kd._id.toString(), kd);
    if (kd.id) keyMap.set(kd.id, kd);
  }

  const activeApis: ActiveAssignedApi[] = [];
  const seenIds = new Set<string>();

  for (const record of allAccessRecords) {
    const rawKeyId = record.apiIntegrationId || record.apiKeyId;
    const keyDoc = (rawKeyId ? keyMap.get(String(rawKeyId)) : null) || record.apiIntegration;

    if (!keyDoc || !keyDoc.apiKey || keyDoc.isActive === false) continue;

    const id = keyDoc._id ? keyDoc._id.toString() : (keyDoc.id || String(rawKeyId || ''));
    if (!id || seenIds.has(id)) continue;
    seenIds.add(id);

    const name = (keyDoc.name || keyDoc.label || keyDoc.provider || record.name || record.provider || 'API Key').trim();

    activeApis.push({
      id,
      name,
      apiKey: keyDoc.apiKey.trim(),
      maxUsers: keyDoc.maxUsers,
      isActive: true,
      keyType: keyDoc.keyType,
      quotaNote: keyDoc.quotaNote,
    });
  }

  // Fallback: If no explicit records in UserApiAccess tables yet, check token.allowedApis or default pool in parallel
  if (activeApis.length === 0) {
    const tokenAllowed = Array.isArray(userDoc.allowedApis) && userDoc.allowedApis.length > 0
      ? userDoc.allowedApis
      : ['YOUTUBE_DATA_V3', 'GEMINI_AI'];

    const slugs = tokenAllowed
      .filter((item): item is string => Boolean(item && typeof item === 'string'))
      .map((item) => item.trim().toUpperCase());

    const fallbackResults = await Promise.all(
      slugs.map(async (slug) => {
        const candidateKey = await integrationsCol.findOne(
          {
            $and: [
              {
                $or: [
                  { provider: slug },
                  { name: { $regex: new RegExp(escapeRegex(slug), 'i') } },
                  { label: { $regex: new RegExp(escapeRegex(slug), 'i') } },
                ],
              },
              { isActive: { $ne: false } },
              { apiKey: { $exists: true, $ne: '' } },
            ],
          },
          { projection: INTEGRATION_PROJECTION }
        );
        return { slug, candidateKey };
      })
    );

    for (const { slug, candidateKey } of fallbackResults) {
      if (candidateKey && candidateKey.apiKey) {
        const id = candidateKey._id ? candidateKey._id.toString() : (candidateKey.id || slug);
        if (!seenIds.has(id)) {
          seenIds.add(id);
          activeApis.push({
            id,
            name: candidateKey.name || candidateKey.label || candidateKey.provider || slug,
            apiKey: candidateKey.apiKey.trim(),
            maxUsers: candidateKey.maxUsers,
            isActive: true,
            keyType: candidateKey.keyType,
            quotaNote: candidateKey.quotaNote,
          });
        }
      } else {
        // Fallback to server environment keys if present
        let envKey = '';
        let envName = '';
        if (slug.includes('YOUTUBE') || slug.includes('YT')) {
          envKey = process.env.YOUTUBE_API_KEY || process.env.NEXT_PUBLIC_YOUTUBE_API_KEY || '';
          envName = 'YouTube Data API';
        } else if (slug.includes('GEMINI') || slug.includes('AI')) {
          envKey = process.env.GEMINI_API_KEY || '';
          envName = 'Google Gemini AI';
        }

        if (envKey) {
          const fallbackId = `env_${slug.toLowerCase()}`;
          if (!seenIds.has(fallbackId)) {
            seenIds.add(fallbackId);
            activeApis.push({
              id: fallbackId,
              name: envName,
              apiKey: envKey.trim(),
              isActive: true,
              keyType: 'SHARED',
            });
          }
        }
      }
    }
  }

  return { userDoc, apis: activeApis };
}

/**
 * Matches an API name against a target keyword (e.g. 'youtube', 'yt', 'gemini', 'ai')
 */
function matchesFeature(apiName: string, feature: 'youtube' | 'gemini' | string): boolean {
  const norm = (apiName || '').toLowerCase().trim();
  const target = (feature || '').toLowerCase().trim();

  if (target === 'youtube' || target === 'yt' || target === 'youtube_data_v3') {
    return norm.includes('youtube') || norm.includes('yt') || norm.includes('video');
  }

  if (target === 'gemini' || target === 'ai' || target === 'gemini_ai') {
    return norm.includes('gemini') || norm.includes('ai') || norm.includes('gpt') || norm.includes('openai');
  }

  return norm.includes(target);
}

/**
 * Returns dynamic user API permissions:
 * - hasYoutubeAccess: boolean
 * - hasGeminiAccess: boolean
 * - assignedApis: Array<{ id, name }> (NO raw keys leaked to browser!)
 */
export async function getUserAssignedApis(
  reqOrUser?: NextRequest | Request | string | TokenDocument
): Promise<UserAssignedApisResult> {
  const { userDoc, apis } = await getActiveAssignedApisForUser(reqOrUser);

  if (!userDoc) {
    return {
      hasYoutubeAccess: false,
      hasGeminiAccess: false,
      assignedApis: [],
    };
  }

  const assignedApis: AssignedApiSummary[] = apis.map((a) => ({
    id: a.id,
    name: a.name,
  }));

  const hasYoutubeAccess = apis.some((a) => matchesFeature(a.name, 'youtube'));
  const hasGeminiAccess = apis.some((a) => matchesFeature(a.name, 'gemini'));

  return {
    hasYoutubeAccess,
    hasGeminiAccess,
    activeCount: assignedApis.length,
    assignedApis,
    userId: userDoc._id ? userDoc._id.toString() : '',
    userName: userDoc.userName || userDoc.user || 'Subscriber',
    plan: userDoc.plan,
  };
}

/**
 * Dynamic User API Key Resolver
 * Resolves the user's assigned active API key for a requested feature (e.g. 'youtube' or 'gemini').
 * Returns 403 error if the user has not been granted access by admin.
 */
export async function resolveUserApiKey(
  feature: 'youtube' | 'gemini' | string,
  reqOrUser?: NextRequest | Request | string | TokenDocument
): Promise<ResolvedApiKeyResult> {
  const { userDoc, apis } = await getActiveAssignedApisForUser(reqOrUser);

  if (!userDoc) {
    return {
      authorized: false,
      error: 'অননুমোদিত অ্যাক্সেস। অনুগ্রহ করে সক্রিয় সাবস্ক্রিপশন সেশন প্রদান করুন। (Unauthorized: Active session required)',
      status: 401,
    };
  }

  // 1. Find assigned API matching feature keyword (case-insensitive name check)
  let matched = apis.find((a) => matchesFeature(a.name, feature));

  // 2. If no direct keyword match, check if user has a single general/custom key assigned
  if (!matched && apis.length === 1) {
    const single = apis[0];
    const singleNorm = single.name.toLowerCase();
    // Allow single key if it doesn't conflict with another specific feature
    if (feature.toLowerCase().includes('youtube') && !singleNorm.includes('gemini') && !singleNorm.includes('gpt')) {
      matched = single;
    } else if (feature.toLowerCase().includes('gemini') && !singleNorm.includes('youtube') && !singleNorm.includes('yt')) {
      matched = single;
    }
  }

  if (!matched || !matched.apiKey) {
    return {
      authorized: false,
      userId: userDoc._id ? userDoc._id.toString() : '',
      userName: userDoc.userName || userDoc.user,
      error: ACCESS_DENIED_ERROR_MESSAGE,
      status: 403,
    };
  }

  return {
    authorized: true,
    apiKey: matched.apiKey,
    name: matched.name,
    id: matched.id,
    userId: userDoc._id ? userDoc._id.toString() : '',
    userName: userDoc.userName || userDoc.user || 'Subscriber',
  };
}

/**
 * Backward-compatible helper for existing route handlers
 */
export async function authorizeUserApi(
  providerOrFeature: string,
  reqOrUser?: NextRequest | Request | string | TokenDocument
): Promise<AuthorizedApiResult> {
  const result = await resolveUserApiKey(providerOrFeature, reqOrUser);
  return {
    ...result,
    provider: providerOrFeature,
    label: result.name,
  };
}

/**
 * Pure helper to derive allowedApis and assignedServices from an already-fetched UserAssignedApisResult
 * without running duplicate database queries.
 */
export function buildUserAllowedApis(assigned: UserAssignedApisResult): UserAllowedApisResult {
  const allowedApis: string[] = [];
  if (assigned.hasYoutubeAccess) allowedApis.push('YOUTUBE_DATA_V3');
  if (assigned.hasGeminiAccess) allowedApis.push('GEMINI_AI');

  const assignedServices: AssignedServiceInfo[] = assigned.assignedApis.map((api) => {
    const norm = api.name.toLowerCase();
    const provider = norm.includes('youtube') || norm.includes('yt')
      ? 'YOUTUBE_DATA_V3'
      : norm.includes('gemini') || norm.includes('ai')
      ? 'GEMINI_AI'
      : api.name.toUpperCase().replace(/\s+/g, '_');

    return {
      provider,
      label: api.name,
      keyType: 'SHARED',
      isActive: true,
    };
  });

  return {
    hasYoutubeAccess: assigned.hasYoutubeAccess,
    hasGeminiAccess: assigned.hasGeminiAccess,
    allowedApis,
    assignedApis: assigned.assignedApis,
    assignedServices,
    userId: assigned.userId,
    userName: assigned.userName,
    plan: assigned.plan,
  };
}

/**
 * Backward-compatible helper for user permissions
 */
export async function getUserAllowedApis(
  reqOrUser?: NextRequest | Request | string | TokenDocument
): Promise<UserAllowedApisResult> {
  const assigned = await getUserAssignedApis(reqOrUser);
  return buildUserAllowedApis(assigned);
}
