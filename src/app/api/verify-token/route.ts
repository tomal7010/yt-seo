import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { getTokensCollection, type TokenDocument } from '@/lib/mongodb';
import { getUserAssignedApis, getUserAllowedApis } from '@/lib/apiAccess';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error('SESSION_SECRET is not configured in environment variables');
  }
  return secret;
}

function calculateDaysRemaining(expiresAt: string | Date | number): number {
  const expMs = typeof expiresAt === 'number' ? expiresAt : new Date(expiresAt).getTime();
  const diffMs = expMs - Date.now();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

function maskToken(token: string): string {
  if (!token) return '****';
  const clean = token.trim();
  if (clean.length <= 6) return clean.slice(0, 2) + '****';
  return clean.slice(0, 4) + '****' + clean.slice(-3);
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token.trim().toUpperCase()).digest('hex');
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

interface SessionPayload {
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

function createSignedSessionProof(payload: SessionPayload): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'SUBSCRIPTION_SESSION' })).toString('base64url');
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(`${header}.${payloadB64}`)
    .digest('base64url');
  return `${header}.${payloadB64}.${signature}`;
}

function verifySessionProof(sessionProof: string): { valid: boolean; payload?: SessionPayload; error?: string } {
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

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    let body: any;
    try {
      body = await req.json();
    } catch {
      body = {};
    }

    const rawInput = (body.token || '').toString().trim();
    const action = body.action || '';
    const sessionProof = body.sessionProof || '';

    const collection = await getTokensCollection();

    // 1. Session verification & heartbeat check
    if (action === 'verify_session' || (!rawInput && sessionProof)) {
      let matchedDoc: TokenDocument | null = null;

      if (rawInput) {
        matchedDoc = await collection.findOne({
          token: { $regex: new RegExp(`^${escapeRegex(rawInput)}$`, 'i') },
        });
      } else if (sessionProof) {
        const proofResult = verifySessionProof(sessionProof);
        if (!proofResult.valid || !proofResult.payload) {
          return NextResponse.json(
            {
              valid: false,
              expired: true,
              message: 'Token is invalid or has expired!',
              error: proofResult.error || 'Invalid session proof',
            },
            { status: 401 }
          );
        }

        const allTokens = await collection.find({}).toArray();
        matchedDoc = allTokens.find(
          (t) => hashToken(t.token) === proofResult.payload!.tokenHash
        ) || null;
      }

      if (!matchedDoc) {
        return NextResponse.json(
          {
            valid: false,
            expired: true,
            message: 'Token is invalid or has expired!',
            error: 'Token document not found in MongoDB or was revoked.',
          },
          { status: 401 }
        );
      }

      if (matchedDoc.active !== true) {
        return NextResponse.json(
          {
            valid: false,
            expired: false,
            message: 'Token is inactive or revoked!',
            error: 'Token has been deactivated.',
          },
          { status: 403 }
        );
      }

      const isExpired = !(new Date(matchedDoc.expiresAt) > new Date());
      if (isExpired) {
        return NextResponse.json(
          {
            valid: false,
            expired: true,
            message: 'Token is invalid or has expired!',
            error: 'Token subscription has expired.',
          },
          { status: 403 }
        );
      }

      const daysRemaining = calculateDaysRemaining(matchedDoc.expiresAt);
      const expiresAtIso = new Date(matchedDoc.expiresAt).toISOString();
      const userName = matchedDoc.userName || matchedDoc.user || 'Subscriber';
      const plan = matchedDoc.plan || 'Monthly Pro';

      const assigned = await getUserAssignedApis(matchedDoc);
      const allowed = await getUserAllowedApis(matchedDoc);

      return NextResponse.json(
        {
          valid: true,
          userName,
          user: userName,
          plan,
          expiresAt: expiresAtIso,
          daysRemaining,
          active: true,
          token: matchedDoc.token,
          hasYoutubeAccess: assigned.hasYoutubeAccess,
          hasGeminiAccess: assigned.hasGeminiAccess,
          assignedApis: assigned.assignedApis,
          allowedApis: allowed.allowedApis,
          assignedServices: allowed.assignedServices,
          sessionSignature: sessionProof,
          sessionProof: sessionProof,
          sessionUser: {
            user: userName,
            plan,
            expiresAt: expiresAtIso,
            daysRemaining,
            role: 'subscriber',
            maskedToken: maskToken(matchedDoc.token),
            token: matchedDoc.token,
            active: true,
            hasYoutubeAccess: assigned.hasYoutubeAccess,
            hasGeminiAccess: assigned.hasGeminiAccess,
            assignedApis: assigned.assignedApis,
            allowedApis: allowed.allowedApis,
            assignedServices: allowed.assignedServices,
            uid: hashToken(matchedDoc.token),
            sessionProof: sessionProof,
            sessionSignature: sessionProof,
            loginAt: new Date().toISOString(),
          },
        },
        { status: 200 }
      );
    }

    // 2. Direct token verification
    if (!rawInput) {
      return NextResponse.json(
        {
          valid: false,
          expired: false,
          message: 'Token is invalid or has expired!',
          error: 'অনুগ্রহ করে অ্যাক্সেস টোকেন লিখুন। (Access token is required)',
        },
        { status: 400 }
      );
    }

    // Query MongoDB for token (case-insensitive regex match)
    const tokenDoc = await collection.findOne({
      token: { $regex: new RegExp(`^${escapeRegex(rawInput)}$`, 'i') },
    });

    // Check if token exists in MongoDB
    if (!tokenDoc) {
      return NextResponse.json(
        {
          valid: false,
          expired: true,
          message: 'Token is invalid or has expired!',
          error: 'Token does not exist in MongoDB database.',
        },
        { status: 401 }
      );
    }

    // Check if token is active (strictly active === true)
    if (tokenDoc.active !== true) {
      return NextResponse.json(
        {
          valid: false,
          expired: false,
          message: 'এই টোকেনটি বর্তমানে নিষ্ক্রিয় (Inactive/Revoked)।',
          error: 'Token is deactivated.',
        },
        { status: 403 }
      );
    }

    // Check if token has expired (strictly new Date(expiresAt) > new Date())
    const isExpired = !(new Date(tokenDoc.expiresAt) > new Date());
    if (isExpired) {
      return NextResponse.json(
        {
          valid: false,
          expired: true,
          message: 'Token is invalid or has expired!',
          error: 'Token subscription has expired.',
        },
        { status: 403 }
      );
    }

    // Valid Token
    const userName = tokenDoc.userName || tokenDoc.user || 'Subscriber';
    const plan = tokenDoc.plan || 'Monthly Pro';
    const tokenHash = hashToken(tokenDoc.token);
    const masked = maskToken(tokenDoc.token);
    const nowMs = Date.now();
    const expTimestamp = new Date(tokenDoc.expiresAt).getTime();
    const expiresAtIso = new Date(tokenDoc.expiresAt).toISOString();
    const daysRemaining = calculateDaysRemaining(tokenDoc.expiresAt);

    const payload: SessionPayload = {
      uid: tokenHash,
      user: userName,
      plan,
      role: 'subscriber',
      tokenHash,
      maskedToken: masked,
      iat: nowMs,
      exp: expTimestamp,
      expiresAt: expiresAtIso,
      daysRemaining,
    };

    const sessionSignature = createSignedSessionProof(payload);

    const assigned = await getUserAssignedApis(tokenDoc);
    const allowed = await getUserAllowedApis(tokenDoc);

    const sessionUser = {
      user: userName,
      plan,
      expiresAt: expiresAtIso,
      daysRemaining,
      token: tokenDoc.token,
      maskedToken: masked,
      active: true,
      hasYoutubeAccess: assigned.hasYoutubeAccess,
      hasGeminiAccess: assigned.hasGeminiAccess,
      assignedApis: assigned.assignedApis,
      allowedApis: allowed.allowedApis,
      assignedServices: allowed.assignedServices,
      loginAt: new Date(nowMs).toISOString(),
      uid: tokenHash,
      sessionProof: sessionSignature,
      sessionSignature,
      role: 'subscriber',
    };

    return NextResponse.json(
      {
        valid: true,
        userName,
        user: userName,
        plan,
        expiresAt: expiresAtIso,
        daysRemaining,
        active: true,
        token: tokenDoc.token,
        hasYoutubeAccess: assigned.hasYoutubeAccess,
        hasGeminiAccess: assigned.hasGeminiAccess,
        assignedApis: assigned.assignedApis,
        allowedApis: allowed.allowedApis,
        assignedServices: allowed.assignedServices,
        sessionSignature,
        sessionProof: sessionSignature,
        sessionUser,
      },
      { status: 200 }
    );
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Database verification error';
    return NextResponse.json(
      {
        valid: false,
        error: errorMsg,
        message: 'Failed to verify token with database.',
      },
      { status: 500 }
    );
  }
}
