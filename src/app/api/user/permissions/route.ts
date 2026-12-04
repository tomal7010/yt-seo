import { NextRequest, NextResponse } from 'next/server';
import { getUserAssignedApis, buildUserAllowedApis } from '@/lib/apiAccess';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-session-proof, x-auth-token, x-user-uid',
};

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  });
}

/**
 * GET /api/user/permissions
 * Returns dynamic list of assigned APIs from UserApiAccess -> ApiIntegration for the authenticated user.
 * Never leaks raw apiKey strings to client browser!
 */
export async function GET(req: NextRequest) {
  try {
    const assigned = await getUserAssignedApis(req);

    if (!assigned.userId) {
      return NextResponse.json(
        {
          success: false,
          error: 'অননুমোদিত অ্যাক্সেস। অনুগ্রহ করে সক্রিয় সাবস্ক্রিপশন সেশন প্রদান করুন। (Unauthorized: Active session required)',
        },
        { status: 401, headers: corsHeaders }
      );
    }

    const allowed = buildUserAllowedApis(assigned);

    return NextResponse.json(
      {
        success: true,
        hasYoutubeAccess: assigned.hasYoutubeAccess,
        hasGeminiAccess: assigned.hasGeminiAccess,
        activeCount: assigned.assignedApis.length,
        assignedApis: assigned.assignedApis,
        allowedApis: allowed.allowedApis,
        assignedServices: allowed.assignedServices,
        userId: assigned.userId,
        userName: assigned.userName,
        plan: assigned.plan,
      },
      {
        status: 200,
        headers: {
          ...corsHeaders,
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('API Error in GET /api/user/permissions:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to retrieve user permissions',
        details: message,
      },
      { status: 500, headers: corsHeaders }
    );
  }
}
